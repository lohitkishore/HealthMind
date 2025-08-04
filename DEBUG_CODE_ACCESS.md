# Healthcare AI Assistant - Code Access for Debugging

## Current React Error Issue

**Error:** "Objects are not valid as a React child (found: object with keys {risk, score})"

## Key Files to Debug

### 1. Dashboard Component
**File:** `client/src/pages/dashboard.tsx`
- Main dashboard where the error occurs
- Risk level display logic around lines 210-215

### 2. Doctor View Component  
**File:** `client/src/components/doctor-view.tsx`
- Risk card rendering (lines 30-44)
- Recently fixed to extract `.risk` and `.score` properties

### 3. Patient View Component
**File:** `client/src/components/patient-view.tsx` 
- Risk data array (lines 68-87)
- Recently updated to use `.risk` property

### 4. Risk Card Component
**File:** `client/src/components/ui/risk-card.tsx`
- Expects `risk` as string and `score` as number
- Has safety checks for undefined values

## Problem Pattern

The error occurs when React tries to render an object like `{risk: "HIGH", score: 0.85}` directly instead of just the string `"HIGH"`.

## Fixed Locations
- ✅ `doctor-view.tsx` - Lines 32, 38, 42 (risk card props)
- ✅ `patient-view.tsx` - Lines 72, 78, 84 (risk data array)
- ✅ `dashboard.tsx` - Lines 213-214 (risk level summary)

## Debugging Steps
1. Check browser console for exact line causing error
2. Search for any remaining `analysisData.riskScores.X` without `.risk`
3. Look for components rendering risk objects directly
4. Verify all risk cards receive proper string/number props

## Sample Data Structure
```javascript
riskScores: {
  ckd: { risk: "HIGH", score: 0.85 },
  diabetes: { risk: "MODERATE", score: 0.65 },
  liver: { risk: "LOW", score: 0.25 }
}
```

## Quick Fix Pattern
```javascript
// WRONG - renders object
risk={riskScores.ckd}

// RIGHT - renders string  
risk={riskScores?.ckd?.risk || "LOW"}
```