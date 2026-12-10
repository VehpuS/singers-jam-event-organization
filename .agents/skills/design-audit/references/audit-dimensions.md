# Audit Dimensions

Score each screen or surface against these dimensions.

| #   | Dimension              | What to evaluate in this repo                                                                                |
| --- | ---------------------- | ------------------------------------------------------------------------------------------------------------ |
| 1   | Visual hierarchy       | Is the one primary action obvious on each screen, in every mode?                              |
| 2   | Spacing and rhythm     | Are gaps, card padding, and section transitions consistent across shell, cards, and dialogs?                  |
| 3   | Typography             | Is the type scale consistent, and large enough on the shared live screen?                     |
| 4   | Color                  | Do colors come from theme tokens and stay readable in both light and dark?                  |
| 5   | Alignment and grid     | Do headers, cards, controls, and list rows align inside the shared layout gutter?               |
| 6   | Components             | Are shadcn/ui components and shared app components reused instead of one-offs?                   |
| 7   | Iconography            | Do icons (parts, claims, coverage, materials, status) use one semantic vocabulary?                                   |
| 8   | Motion and transitions | Do dialog, drawer, and live run-of-show transitions feel intentional?                        |
| 9   | Empty states           | Do empty playlists, suggestions, exercises, and applications point to the next action?                     |
| 10  | Loading states         | Are sign-in, saving, recommender, and live-sync loading states informative and stable?                    |
| 11  | Error states           | Do sign-in, save, validation, and offline issues explain how to recover?                               |
| 12  | Theming                | Is there a complete light and dark theme with no rogue hard-coded values? |
| 13  | Density                | Is a portrait phone screen calm (one job, one primary action) with no clipping?         |
| 14  | Responsiveness         | Does it work in portrait and landscape, phone to desktop to projector?                   |
| 15  | Accessibility          | Are contrast, touch targets, screen reader labels, focus, and reduced motion handled?                |

## Recommended Audit Order

1. Shared shell and navigation
2. Participant pre-event (the most-used surface)
3. Live participation on phones
4. Live facilitation screen
5. Admin flows
