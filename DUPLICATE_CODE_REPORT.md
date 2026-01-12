# Critical Duplicate Code Analysis Report

**Generated:** 2025-01-15  
**Project:** Bank.Ai  
**Analysis Scope:** Critical/High-Impact Duplicates Only

---

## Executive Summary

This report identifies **8 critical duplicate code patterns** across the codebase that impact maintainability, increase bug risk, and create technical debt. The duplicates span both backend (Python) and frontend (React/JavaScript) code.

**Total Duplicates Found:**
- **Backend:** 3 critical patterns
- **Frontend:** 5 critical patterns

**Priority:** HIGH - These duplicates should be refactored to shared utilities to reduce maintenance burden and prevent inconsistencies.

---

## 1. Backend Service Files (CRITICAL - Unused Duplicates)

### Issue
Old service files in `backend/services/` directory are duplicates of files in `backend/src/services/` and are **NOT being used** anywhere in the codebase.

### Duplicate Files

#### 1.1 `backend/services/resume_parser.py` vs `backend/src/services/resume_parser.py`
- **Status:** `backend/services/resume_parser.py` is **UNUSED**
- **Evidence:** All imports use `from src.services.resume_parser import parse_resume`
- **Similarity:** ~95% (minor differences in form data handling logic)
- **Impact:** 
  - **HIGH** - Confusion about which file is active
  - Risk of editing wrong file
  - Codebase bloat
- **Recommendation:** **DELETE** `backend/services/resume_parser.py` (and entire `backend/services/` directory if unused)

#### 1.2 `backend/services/google_drive.py` vs `backend/src/services/google_drive.py`
- **Status:** `backend/services/google_drive.py` is **UNUSED**
- **Evidence:** Only `backend/src/services/storage.py` imports from `src.services.google_drive`
- **Similarity:** ~98% (only difference: old file uses `utils.logger`, new uses `src.utils.logger` and `src.config.settings`)
- **Impact:**
  - **HIGH** - Same risks as above
- **Recommendation:** **DELETE** `backend/services/google_drive.py`

### Files Using Active Versions
- `backend/src/routes/resume.py`
- `backend/src/routes/resumes/admin.py`
- `backend/src/routes/resumes/company.py`
- `backend/src/routes/resumes/user_profile.py`
- `backend/src/routes/resumes/gmail.py`
- `backend/src/workers/tasks.py`
- `backend/src/services/storage.py`

---

## 2. Backend Utility Function: `clean_dict_values()` (CRITICAL)

### Issue
The `clean_dict_values()` function is duplicated **4 times** across different route files with identical implementations.

### Locations
1. `backend/src/routes/resume.py` (lines 33-46)
2. `backend/src/routes/resumes/admin.py` (lines 27-41)
3. `backend/src/routes/resumes/company.py` (lines 28-42)
4. `backend/src/routes/resumes/user_profile.py` (lines 29-43)

### Code Comparison
All 4 implementations are **100% identical**:
```python
def clean_dict_values(data: dict) -> dict:
    """Recursively clean null bytes from dictionary values"""
    if not isinstance(data, dict):
        return data
    cleaned = {}
    for key, value in data.items():
        if isinstance(value, str):
            cleaned[key] = clean_null_bytes(value)
        elif isinstance(value, dict):
            cleaned[key] = clean_dict_values(value)
        elif isinstance(value, list):
            cleaned[key] = [clean_null_bytes(str(v)) if isinstance(v, str) else v for v in value]
        else:
            cleaned[key] = value
    return cleaned
```

### Impact
- **HIGH** - Any bug fix or enhancement must be applied 4 times
- Risk of inconsistent implementations if one is updated but others aren't
- Violates DRY (Don't Repeat Yourself) principle

### Recommendation
**Refactor to:** `backend/src/utils/data_cleaner.py` or `backend/src/utils/helpers.py`

---

## 3. Frontend Validation Functions (HIGH PRIORITY)

### Issue
Email and password validation functions are duplicated across 3 authentication pages with minor inconsistencies.

### Locations

#### 3.1 `validateEmail()` Function
**Locations:**
1. `frontend/src/pages/Login.jsx` (lines 54-57)
2. `frontend/src/pages/SignUp.jsx` (lines 32-35)
3. `frontend/src/pages/ForgotPassword.jsx` (lines 22-25)

**Code Comparison:**
All 3 implementations are **100% identical**:
```javascript
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}
```

#### 3.2 `validatePassword()` Function
**Locations:**
1. `frontend/src/pages/Login.jsx` (lines 59-61): `password.length >= 8`
2. `frontend/src/pages/SignUp.jsx` (lines 37-39): `password.length >= 6` ⚠️ **INCONSISTENT**
3. `frontend/src/pages/ForgotPassword.jsx` (lines 27-29): `password.length >= 8`

**Issue:** SignUp allows 6 characters while Login and ForgotPassword require 8. This is a **security inconsistency**.

### Impact
- **HIGH** - Inconsistent password requirements create user confusion
- Maintenance burden: changes must be applied 3 times
- Risk of security issues if requirements diverge

### Recommendation
**Refactor to:** `frontend/src/utils/validation.js`
```javascript
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePassword = (password, minLength = 8) => {
  return password.length >= minLength
}
```

---

## 4. Frontend Helper Functions: `getInitials()` (MEDIUM-HIGH PRIORITY)

### Issue
The `getInitials()` function is duplicated in 3 admin components with slight variations.

### Locations
1. `frontend/src/components/admin/AdminDashboard.jsx` (lines 28-31)
2. `frontend/src/components/admin/SearchTalent.jsx` (lines 88-95)
3. `frontend/src/components/admin/SearchUsingJD.jsx` (lines 10-13)

### Code Comparison

**AdminDashboard.jsx:**
```javascript
const getInitials = (name) => {
  if (!name || name === 'N/A') return '??'
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2)
}
```

**SearchTalent.jsx:**
```javascript
const getInitials = (name) => {
  if (!name || name === 'Unknown') return '??'
  return name
    .split(' ')
    .map(part => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
```

**SearchUsingJD.jsx:**
```javascript
const getInitials = (name) => {
  if (!name || name === 'Unknown Candidate') return '??';
  return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
}
```

### Differences
- Different fallback checks: `'N/A'` vs `'Unknown'` vs `'Unknown Candidate'`
- Different null handling approaches
- Functionally equivalent but inconsistent

### Impact
- **MEDIUM-HIGH** - Inconsistent behavior across components
- Maintenance burden: 3 copies to maintain

### Recommendation
**Refactor to:** `frontend/src/utils/helpers.js`
```javascript
export const getInitials = (name) => {
  if (!name || name === 'N/A' || name === 'Unknown' || name === 'Unknown Candidate') {
    return '??'
  }
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)
}
```

---

## 5. Frontend Helper Function: `formatUserType()` (LOW-MEDIUM PRIORITY)

### Issue
The `formatUserType()` function exists only in `AdminDashboard.jsx` but could be useful in other admin components.

### Location
- `frontend/src/components/admin/AdminDashboard.jsx` (lines 33-36)

### Code
```javascript
const formatUserType = (type) => {
  if (!type) return 'N/A'
  return type.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}
```

### Impact
- **LOW-MEDIUM** - Currently only used in one place, but should be extracted for reusability
- If other components need similar formatting, they'll duplicate this logic

### Recommendation
**Refactor to:** `frontend/src/utils/helpers.js` (alongside `getInitials()`)

---

## 6. Frontend Text Cleaning Functions (MEDIUM PRIORITY)

### Issue
Two similar text cleaning functions exist in `AdminDashboard.jsx` with overlapping functionality.

### Locations (both in same file)
1. `frontend/src/components/admin/AdminDashboard.jsx` - `cleanCertText()` (lines 12-26)
2. `frontend/src/components/admin/AdminDashboard.jsx` - `cleanText()` (lines 494-501)

### Code Comparison

**cleanCertText():**
```javascript
const cleanCertText = (text) => {
  if (!text) return '';
  if (typeof text !== 'string') {
    if (typeof text === 'object' && text !== null && text.name) {
      text = text.name;
    } else {
      return '';
    }
  }
  return text
    .replace(/^[●☐☑✓✔✅❌□■▪▫•◦‣⁃∙⦿⦾]+\s*/g, '')
    .replace(/^[\-\*\d\.]+\s*/g, '')
    .replace(/^[\s\W]+/, '')
    .trim();
}
```

**cleanText():**
```javascript
const cleanText = (text) => {
  if (!text) return text
  return text
    .replace(/^[●☐☑✓✔✅❌□■▪▫•◦‣⁃∙⦿⦾]+\s*/g, '') // Added ● explicitly
    .replace(/^[\-\*\d\.]+\s*/g, '') // Remove list markers
    .replace(/^[\s\W]+/, '') // Remove any leading non-word characters
    .trim()
}
```

### Differences
- `cleanCertText()` has type checking and object handling
- `cleanText()` is simpler but less robust
- Both use identical regex patterns

### Impact
- **MEDIUM** - Could be unified into a single robust function
- Confusion about which function to use

### Recommendation
**Refactor to:** Merge into single `cleanText()` function in `frontend/src/utils/textHelpers.js` with optional parameters for different use cases.

---

## 7. Frontend CSS Duplicates (MEDIUM PRIORITY)

### Issue
Extensive CSS duplication across authentication page stylesheets (Login, SignUp, ForgotPassword).

### Locations
1. `frontend/src/pages/Login.css` (372 lines)
2. `frontend/src/pages/SignUp.css` (362 lines)
3. `frontend/src/pages/ForgotPassword.css` (405 lines)

### Duplicate Patterns Identified

#### 7.1 Animated Background (100% identical)
- `.animated-background` class
- `@keyframes gradientShift` animation
- Background gradient definition
- **Lines:** Login.css (11-33), SignUp.css (11-33), ForgotPassword.css (11-33)

#### 7.2 Gradient Orbs (100% identical)
- `.gradient-orb` base class
- `.orb-1`, `.orb-2`, `.orb-3`, `.orb-4` positioning
- `@keyframes float` animation
- **Lines:** Login.css (35-89), SignUp.css (35-89), ForgotPassword.css (35-89)

#### 7.3 Card Styling (95% similar)
- `.login-card` / `.signup-card` / `.forgot-password-card`
- Same backdrop-filter, border-radius, padding, box-shadow
- Only difference: max-width and overflow properties

#### 7.4 Brand Header (100% identical)
- `.brand-header`, `.brand-title`, `.brand-tagline`
- **Lines:** Login.css (107-131), SignUp.css (109-133), ForgotPassword.css (107-131)

#### 7.5 Form Elements (95% similar)
- `.form-group`, `.form-group input`, `.form-group label`
- `.password-input-wrapper`, `.password-toggle`
- Focus states, error states
- Minor variations in gap spacing

#### 7.6 Button Styling (95% similar)
- `.login-button` / `.signup-button` / `.forgot-password-button`
- Same gradient, padding, border-radius, box-shadow
- Identical hover and disabled states

#### 7.7 Error/Success Messages (90% similar)
- `.auth-error-popup`, `.error-content`, `.close-error`
- Same styling with minor class name differences

### Estimated Duplication
- **~250 lines** of CSS are duplicated across all 3 files
- **~80%** of Login.css and ForgotPassword.css content is duplicated
- **~70%** of SignUp.css content is duplicated (has additional `.form-row` styles)

### Impact
- **MEDIUM** - Large maintenance burden
- Style changes must be applied 3 times
- Risk of visual inconsistencies
- Increased bundle size

### Recommendation
**Refactor to:** 
1. Create `frontend/src/styles/shared/auth.css` for common styles
2. Keep page-specific styles in individual files
3. Import shared styles: `@import './shared/auth.css'`

**Shared CSS should include:**
- Animated background and gradient orbs
- Brand header styles
- Form group base styles
- Button base styles
- Error message styles
- Responsive breakpoints

---

## 8. Backend File Upload Validation Pattern (LOW-MEDIUM PRIORITY)

### Issue
File type validation pattern is repeated across multiple route handlers, though it uses a shared utility function.

### Locations
All routes import `validate_file_type` from `src.utils.validators`, but the pattern of checking `ALLOWED_EXTENSIONS` is repeated:

1. `backend/src/routes/jd_analysis.py` (line 57)
2. `backend/src/routes/resume.py` (lines 240, 540)
3. `backend/src/routes/resumes/admin.py` (line 60)
4. `backend/src/routes/resumes/company.py` (line 60)
5. `backend/src/routes/resumes/user_profile.py` (line 76)

### Pattern
```python
ALLOWED_EXTENSIONS = ['pdf', 'docx']
# ... later in code ...
if not validate_file_type(file.filename, ALLOWED_EXTENSIONS):
    raise HTTPException(...)
```

### Impact
- **LOW-MEDIUM** - The validation logic is centralized, but the constant definition and error handling pattern is duplicated
- Each route defines `ALLOWED_EXTENSIONS` separately (though they're all the same)

### Recommendation
**Option 1:** Move `ALLOWED_EXTENSIONS` to `backend/src/config/settings.py`  
**Option 2:** Create a shared upload validation decorator or dependency

---

## Summary of Recommendations

### Immediate Actions (HIGH Priority)

1. **DELETE unused service files:**
   - `backend/services/resume_parser.py`
   - `backend/services/google_drive.py`
   - Consider deleting entire `backend/services/` directory if only these files exist

2. **Refactor `clean_dict_values()` to shared utility:**
   - Create `backend/src/utils/data_cleaner.py`
   - Update all 4 route files to import from shared location

3. **Fix password validation inconsistency:**
   - Standardize to 8 characters minimum across all pages
   - Refactor validation functions to `frontend/src/utils/validation.js`

### Short-term Actions (MEDIUM Priority)

4. **Extract frontend helper functions:**
   - Create `frontend/src/utils/helpers.js` with:
     - `getInitials()`
     - `formatUserType()`
   - Create `frontend/src/utils/textHelpers.js` with:
     - Unified `cleanText()` function

5. **Refactor CSS duplicates:**
   - Create `frontend/src/styles/shared/auth.css`
   - Extract ~250 lines of common styles

### Long-term Actions (LOW Priority)

6. **Centralize file upload constants:**
   - Move `ALLOWED_EXTENSIONS` to settings
   - Consider upload validation decorator

---

## Impact Assessment

### Maintenance Burden
- **Current:** Changes to validation/helper functions require updates in 3-4 locations
- **After Refactoring:** Single source of truth, changes in 1 location

### Bug Risk
- **Current:** HIGH - Inconsistent implementations (e.g., password length)
- **After Refactoring:** LOW - Single implementation ensures consistency

### Code Quality
- **Current:** Violates DRY principle, technical debt
- **After Refactoring:** Follows best practices, easier to maintain

### Estimated Refactoring Effort
- **Backend:** 2-3 hours
- **Frontend:** 4-6 hours
- **CSS:** 2-3 hours
- **Total:** ~8-12 hours

---

## Notes

- This analysis focused on **critical/high-impact duplicates** only
- Minor duplicates (e.g., similar import statements) were excluded
- All duplicate code was verified by reading actual file contents
- Similarity percentages are estimates based on code comparison

---

**Report End**

