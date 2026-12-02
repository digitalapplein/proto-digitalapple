Vodafone Business NIS2 assessment prototype

OPEN THE PROTOTYPE
Extract the package and open index.html in Chrome. Keep the assets folder next
to the HTML files. The cover links to the readiness check, full assessment,
sample outcomes, PDF previews and the plan email preview.

Use Prototype → Fill the form with sample details to test either journey
from any step. The cover also opens each prefilled form directly. Add
?review=0 before a page’s #shortcut to capture the design without the
reviewer interface.

To review both journeys on the same origin, including contact details carried
from the readiness check into the full assessment, you can serve this directory:

    python3 -m http.server 8765

Then open http://127.0.0.1:8765 in Chrome.

SAVE A REPORT
Open a sample PDF preview from the cover and choose Save PDF, then Save as PDF
in Chrome’s print dialog. Reports follow the 16:9 Figma layouts.

REBUILD AFTER EDITING THE SOURCE
    python3 tests/build.py
    python3 tests/build_full.py
    node tests/logic.test.js

The browser smoke scripts use Playwright with installed Chrome. Set
NIS2_TEST_URL to the prototype server and NIS2_TEST_OUTPUT to the desired
directory for captures.

This is a local review prototype. Email delivery and expert requests are
simulated. Romanian privacy wording remains for Vodafone to approve.
