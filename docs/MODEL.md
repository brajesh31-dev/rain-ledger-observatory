# Model and interpretation

## Representation

The catalogue contains exactly two named fictional gauge registers and exactly sixty positions per register. Its required kind is fictional-demonstration; the required unit is 0.1 mm. Each entry is either null or an integer from 0 to 1000 inclusive. The bounds are a teaching-input contract, not a statement about possible precipitation. The model rejects another name, station count, unit, kind, fractional, negative, out-of-range or nonnumeric reading. The application does not accept uploaded catalogues; the validation boundary protects against an accidentally corrupted bundled file.

The calendar is generated starting January 1 2024, using sixty successive UTC date offsets. This gives January's 31 positions followed by February's 29, including leap day. The integer index is independent of browser timezone and daylight-saving choices. A start or end must be exactly one of those generated date strings. Both endpoints are inclusive. The range is invalid when the former exceeds the latter.

## Missing and measured semantics

For an inclusive window, define D as its calendar dates. A station's measured subset M contains only those dates whose reading is not null. For every date in M let x be its integer reading. The observed-in-this-fictional-register total is the integer sum of x, and maximum the greatest x. If M is empty both values are null, not zero. The model separately reports:

- measured count = size of M;
- missing count = size of D minus size of M;
- zero count = count of measured x equal to zero;
- positive count = count of measured x greater than zero.

The first two counts partition the calendar; the latter two partition measured dates. No interpolation, gap filling, uncertainty estimate or climate classification is computed. Zero is important evidence within the toy scheme, not a missing code.

## Comparable coverage

Comparing unadjusted totals can be misleading when date coverage differs. Define P as the intersection of both measured sets, on precisely matching dates. For each gauge summarize its entries restricted to P. If P is empty, neither paired total nor difference is defined. Otherwise subtract Cinder Glass from Moss Arcade. No normalization or extrapolation is made. The pairing does not promise that real gauges are comparable; it only demonstrates the elementary aligned-date arithmetic with invented values.

The default independent receipts are 876 and 753 tenths. Each has 56 entries, but their missing dates differ. The aligned intersection contains 53 dates and totals 870 and 729 tenths. The signed paired difference is 729 minus 870, or −141 tenths. The difference between independent sums would instead be −123 tenths; the interface intentionally does not label that difference as aligned.

January 11 has two nulls and therefore zero measured dates and no paired result. January 1 has two zero values and therefore one measured date per register, total zero, maximum zero and difference zero. Both scenarios are part of the model oracle and browser journeys.

## Grouped reading

Grouping affects only the chart and equivalent exact table. The upper independent and paired receipts are still calculated across the whole selected window. Daily groups have one date each. Monthly grouping partitions by the ISO year-month prefix of each selected date. If a range crosses a month boundary partway through a month, only the selected dates contribute; nothing is inferred about excluded days.

Within each group the same summary semantics apply. Summing measured group subtotals equals the independent total if there is at least one measured date. If every group is empty, the independent total remains N/A. Each group has a measured count and selected-date denominator. January and February in the full window have different lengths, so the table states coverage explicitly rather than letting the heights imply equivalent samples.

## Graphic mapping and formatting

The plot has a common maximum chosen from both gauges' selected group totals, with a one-tenth minimum scale if all values are absent or zero. Positive bars are proportional to the group total. Zero is an outlined ellipse on the reference line and a null is a cross below it. This distinguishes both in shape rather than color only. The plot is decorative for assistive technology because the exact native table carries equivalent values, dates and coverage. No external graphing library is used.

The formatter receives only safe integer tenths or null. It constructs whole digits and the single remainder digit exactly, prefixes a minus sign for negative values, and uses N/A for null. All model accumulations remain in integer tenths. The contract's largest station sum is 60,000 tenths, safely within integer arithmetic. SVG bar coordinates are presentation-only proportions and do not feed any model result.

## Application state and invalid draft

The catalogue is loaded once through local static HTTP, validated, and kept in memory. No storage or external state is used. Native selectors form the draft; a separate applied object drives the displayed receipt. Draft edits leave the old receipt visible with a clear pending status. Applying an invalid range hides results and reports the issue; applying a valid range or resetting restores the receipt. A catalogue read failure hides all results and supplies Retry.

See [TESTING.md](TESTING.md) for the exhaustive independent oracle and native browser coverage.
