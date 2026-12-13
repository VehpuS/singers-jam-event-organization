# Scope Discipline

Keep design work visually focused unless the user expands the scope.

## Touch

- card, dialog, and layout styling
- spacing, typography, and alignment
- icon and label treatments
- dialog and drawer presentation polish
- accessible labels, hints, and contrast fixes
- low-risk copy tightening for clarity

## Do Not Touch

- database schema, Drizzle models, or server actions unless the visual design truly requires new UI state
- the playlist recommender and coverage / participation calculations
- Auth.js sign-in behavior
- notification sending rules (nothing sends without the admin's tap)
- live-show sync logic

## Decision Tree

- If the improvement is purely visual, proceed.
- If it needs one new view prop or local UI state, proceed and note it.
- If it changes navigation, persistence, permissions, or what other singers can see, stop and confirm scope.

## Ask Before Proceeding

Use this when the design implies a product decision:

"I noticed the current UI would need a behavior change to support this design cleanly. Before I design for that, do you want the scope to include [specific behavior change]?"
