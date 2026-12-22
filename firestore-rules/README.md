# PROJECT ECHO — Independent Firestore Security Rules

Every Firebase project in PROJECT ECHO has its own isolated Firestore database and its own dedicated security rules file:

| Firebase Project | Rules File | Target Hardening Phase |
|---|---|---|
| ECHO IDENTITY | `identity.rules` | Phase 03–04 |
| DIV-01 ANIMUS | `animus.rules` | Phase 06–08 |
| DIV-02 THE BROTHERHOOD | `brotherhood.rules` | Phase 10–12 |
| DIV-03 EAGLE VISION | `eagle-vision.rules` | Phase 14 |
| DIV-04 INITIATES | `initiates.rules` | Phase 16 |
| DIV-05 ABSTERGO | `abstergo.rules` | Phase 17 |

## Security Policy
1. **Deny by default:** All collections are locked (`allow read, write: if false;`) during Phase 01.
2. **Never use Test Mode in production:** Never paste `allow read, write: if true;` into any Firebase project.
3. **Never trust client UIDs or role strings:** All production rules added in Phases 03–17 will verify `request.auth != null` and server-side membership/role documents inside each project.
4. **Manual deployment:** Paste each file into its corresponding Firebase Console -> Firestore Database -> Rules tab and click **Publish**.
