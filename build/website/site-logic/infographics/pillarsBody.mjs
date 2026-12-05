// Generated from the author's file Ops Management.drawio (agent-e2, project/sources, commit 5a0826f), drawn by the draw.io graph library: each box and arrow as the file routes it.
// The file's boxes and arrows are in the same order as the file; each box sits between <!--pbox:Name--> and <!--/pbox-->, each arrow is a <g data-link="from|to">.
export const PILLARS_SIZE = [951, 666];
export const PILLARS_BOXES = [
 {
  "name": "Contention",
  "x": 150.5,
  "y": 157.5,
  "w": 100,
  "h": 40,
  "tip": "There are 2 types of counters that impact performance and capacity. Contention is the primary counter for performance, while utilization is the primary counter for capacity.",
  "grey": true
 },
 {
  "name": "Performance",
  "x": 140.5,
  "y": 277.5,
  "w": 120,
  "h": 60,
  "tip": "Performance is more time sensitive and important than capacity. Manage performance first, capacity second.",
  "grey": false
 },
 {
  "name": "Availability",
  "x": 140.5,
  "y": 417.5,
  "w": 120,
  "h": 60,
  "tip": "2 types of availability: unplanned and planned downtime. As a result there are 2 metrics: Operational Availability (%) and Actual Availability (%)",
  "grey": false
 },
 {
  "name": "Compliance",
  "x": 220.5,
  "y": 557.5,
  "w": 120,
  "h": 60,
  "tip": "Compliance is measured against both internal and industry standard.",
  "grey": false
 },
 {
  "name": "Utilization",
  "x": 450.5,
  "y": 157.5,
  "w": 100,
  "h": 40,
  "tip": "Utilization serves performance and capacity differently. For performance, looks at actual and real utilization. For capacity, it is measured against usable capacity (after HA and buffer)",
  "grey": true
 },
 {
  "name": "Reservation",
  "x": 450.5,
  "y": 37.5,
  "w": 100,
  "h": 40,
  "tip": "",
  "grey": true
 },
 {
  "name": "Capacity",
  "x": 440.5,
  "y": 277.5,
  "w": 120,
  "h": 60,
  "tip": "Capacity management is about maximizing utilization, without compromising performance. It also considers latent workload and future demand",
  "grey": false
 },
 {
  "name": "Cost",
  "x": 740.5,
  "y": 277.5,
  "w": 120,
  "h": 60,
  "tip": "Cost go hand in hand with capacity. The higher the utilization of the IaaS, the lower the cost per VM. Cost is separate to capacity as it can be optimized without reducing capacity",
  "grey": false
 },
 {
  "name": "Allocation",
  "x": 750.5,
  "y": 157.5,
  "w": 100,
  "h": 40,
  "tip": "Key metric: overcommit ratio. Allocation complements demand as newly provisioned VM tend to be idle (which can be months)",
  "grey": true
 },
 {
  "name": "Commitment",
  "x": 750.5,
  "y": 37.5,
  "w": 100,
  "h": 40,
  "tip": "This means approved projects. Future load cannot be detected by demand model, as they do not exist. Use Allocation model to complement the demand model.",
  "grey": true
 },
 {
  "name": "Price",
  "x": 740.5,
  "y": 417.5,
  "w": 120,
  "h": 60,
  "tip": "Price can move independently of cost. It has concept such as discount and progressive pricing. Use Price to discourage large unused VM.",
  "grey": false
 },
 {
  "name": "Configuration",
  "x": 440.5,
  "y": 417.5,
  "w": 120,
  "h": 60,
  "tip": "",
  "grey": false
 },
 {
  "name": "Security",
  "x": 370.5,
  "y": 557.5,
  "w": 120,
  "h": 60,
  "tip": "A subset of Configuration impacts Security.",
  "grey": false
 },
 {
  "name": "Inventory",
  "x": 660.5,
  "y": 557.5,
  "w": 120,
  "h": 60,
  "tip": "Inventory is related, but not identical to configuration. Inventory is what you have. Configuration is properties of what you have.",
  "grey": false
 },
 {
  "name": "Sustainability",
  "x": 510.5,
  "y": 557.5,
  "w": 120,
  "h": 60,
  "tip": "A subset of Configuration impacts Security.",
  "grey": false
 },
 {
  "name": "Buffer",
  "x": 600.5,
  "y": 157.5,
  "w": 100,
  "h": 40,
  "tip": "Utilization serves performance and capacity differently. For performance, looks at actual and real utilization. For capacity, it is measured against usable capacity (after HA and buffer)",
  "grey": true
 },
 {
  "name": "Share",
  "x": 10.5,
  "y": 157.5,
  "w": 100,
  "h": 40,
  "tip": "",
  "grey": true
 },
 {
  "name": "Value",
  "x": 820.5,
  "y": 557.5,
  "w": 120,
  "h": 60,
  "tip": "Price can move independently of cost. It has concept such as discount and progressive pricing. Use Price to discourage large unused VM.",
  "grey": false
 }
];
export const PILLARS_BODY = "<defs><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient><linearGradient x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\" id=\"mx-gradient-ffffff-0.9-ffffff-0.1-s-0\"><stop offset=\"0%\" style=\"stop-color:#ffffff;stop-opacity:0.9\"/><stop offset=\"100%\" style=\"stop-color:#ffffff;stop-opacity:0.1\"/></linearGradient></defs><!----><g data-link=\"Contention|Performance\" data-arrow=\"\"><path d=\"M 200.5 197.5 L 200.5 271.13\" fill=\"none\" stroke=\"#ff0000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 200.5 276.38 L 197 269.38 L 200.5 271.13 L 204 269.38 Z\" fill=\"#ff0000\" stroke=\"#ff0000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Contention|Utilization\" data-tip=\"While they have negative correlation, contention can develop at low utilization. Unbalanced and configuration are 2 typical cause.\" data-arrow=\"\"><path d=\"M 256.87 177.5 L 444.13 177.5\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 251.62 177.5 L 258.62 174 L 256.87 177.5 L 258.62 181 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 449.38 177.5 L 442.38 181 L 444.13 177.5 L 442.38 174 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Contention--><g><rect x=\"150.5\" y=\"157.5\" width=\"100\" height=\"40\" rx=\"6\" ry=\"6\" fill=\"#f5f5f5\" stroke=\"default\" pointer-events=\"none\"/><path d=\"M 157.65 156.5 Q 149.5 156.5 149.5 164.65 L 149.5 173.5 Q 200.5 185.5 251.5 173.5 L 251.5 164.65 Q 251.5 156.5 243.35 156.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#585858\" font-family=\"Helvetica\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"200.5\" y=\"183\">Contention</text></g></g><!--/pbox--><!----><g data-link=\"Performance|Availability\" data-tip=\"Intermitten availability impacts performance, especially in active/passive architecture.\" data-arrow=\"\"><path d=\"M 170.5 343.87 L 170.5 417.5\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 170.5 338.62 L 174 345.62 L 170.5 343.87 L 167 345.62 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Performance|Capacity\" data-tip=\"Performance and Capacity have opposite relationship. Highest performance is achieved at lowest capacity, as that\u2019s when the VM or Infra is delivering the most amount of work.\" data-arrow=\"\"><path d=\"M 260.5 307.5 L 434.13 307.5\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 439.38 307.5 L 432.38 311 L 434.13 307.5 L 432.38 304 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Performance--><g><rect x=\"140.5\" y=\"277.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 150.65 276.5 Q 139.5 276.5 139.5 287.65 L 139.5 301.5 Q 200.5 319.5 261.5 301.5 L 261.5 287.65 Q 261.5 276.5 250.35 276.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"200.5\" y=\"313\">Performance</text></g></g><!--/pbox--><!----><g data-link=\"Availability|Configuration\" data-tip=\"Design must include availability requirements\" data-arrow=\"\"><path d=\"M 266.87 447.5 L 440.5 447.5\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 261.62 447.5 L 268.62 444 L 266.87 447.5 L 268.62 451 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Availability|Price\" data-tip=\"The higher the Availability SLA, the higher the price.\" data-arrow=\"\"><path d=\"M 200.5 477.5 L 200.5 637.5 Q 200.5 647.5 210.5 647.5 L 790.5 647.5 Q 800.5 647.5 800.5 637.5 L 800.5 483.87\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 800.5 478.62 L 804 485.62 L 800.5 483.87 L 797 485.62 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Availability--><g><rect x=\"140.5\" y=\"417.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 150.65 416.5 Q 139.5 416.5 139.5 427.65 L 139.5 441.5 Q 200.5 459.5 261.5 441.5 L 261.5 427.65 Q 261.5 416.5 250.35 416.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"200.5\" y=\"453\">Availability</text></g></g><!--/pbox--><!----><g data-link=\"Compliance|Security\" data-arrow=\"\"><path d=\"M 340.5 587.5 L 364.13 587.5\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 369.38 587.5 L 362.38 591 L 364.13 587.5 L 362.38 584 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Compliance--><g><rect x=\"220.5\" y=\"557.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 230.65 556.5 Q 219.5 556.5 219.5 567.65 L 219.5 581.5 Q 280.5 599.5 341.5 581.5 L 341.5 567.65 Q 341.5 556.5 330.35 556.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"280.5\" y=\"593\">Compliance</text></g></g><!--/pbox--><!----><g data-link=\"Utilization|Reservation\" data-arrow=\"\"><path d=\"M 500.5 157.5 L 500.5 83.87\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 500.5 78.62 L 504 85.62 L 500.5 83.87 L 497 85.62 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Utilization|Capacity\" data-tip=\"Against usable. Utilization is not measured againsts the total, raw capacity. It is relative to usable capacity, excluding HA and buffer.\" data-arrow=\"\"><path d=\"M 500.5 197.5 L 500.5 271.13\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 500.5 276.38 L 497 269.38 L 500.5 271.13 L 504 269.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Utilization|Performance\" data-tip=\"Against raw. Utilization is measured againsts the total, raw capacity.\" data-arrow=\"\"><path d=\"M 475.5 197.5 L 475.5 227.5 Q 475.5 237.5 465.5 237.5 L 240.5 237.5 Q 230.5 237.5 230.5 247.5 L 230.5 271.13\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 230.5 276.38 L 227 269.38 L 230.5 271.13 L 234 269.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Utilization--><g><rect x=\"450.5\" y=\"157.5\" width=\"100\" height=\"40\" rx=\"6\" ry=\"6\" fill=\"#f5f5f5\" stroke=\"default\" pointer-events=\"none\"/><path d=\"M 457.65 156.5 Q 449.5 156.5 449.5 164.65 L 449.5 173.5 Q 500.5 185.5 551.5 173.5 L 551.5 164.65 Q 551.5 156.5 543.35 156.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#585858\" font-family=\"Helvetica\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"500.5\" y=\"183\">Utilization</text></g></g><!--/pbox--><!----><g data-link=\"Reservation|Contention\" data-arrow=\"\"><path d=\"M 450.5 57.5 L 210.5 57.5 Q 200.5 57.5 200.5 67.5 L 200.5 151.13\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 200.5 156.38 L 197 149.38 L 200.5 151.13 L 204 149.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Reservation|Price\" data-arrow=\"\"><path d=\"M 500.5 37.5 L 500.5 27.5 Q 500.5 17.5 510.5 17.5 L 890.5 17.5 Q 900.5 17.5 900.5 27.5 L 900.5 437.5 Q 900.5 447.5 890.5 447.5 L 866.87 447.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 861.62 447.5 L 868.62 444 L 866.87 447.5 L 868.62 451 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Reservation|Share\" data-arrow=\"\"><path d=\"M 450.5 57.5 L 70.5 57.5 Q 60.5 57.5 60.5 67.5 L 60.5 151.13\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 60.5 156.38 L 57 149.38 L 60.5 151.13 L 64 149.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Reservation--><g><rect x=\"450.5\" y=\"37.5\" width=\"100\" height=\"40\" rx=\"6\" ry=\"6\" fill=\"#f5f5f5\" stroke=\"default\" pointer-events=\"none\"/><path d=\"M 457.65 36.5 Q 449.5 36.5 449.5 44.65 L 449.5 53.5 Q 500.5 65.5 551.5 53.5 L 551.5 44.65 Q 551.5 36.5 543.35 36.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#585858\" font-family=\"Helvetica\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"500.5\" y=\"63\">Reservation</text></g></g><!--/pbox--><!----><g data-link=\"Capacity|Cost\" data-tip=\"You can increase capacity by reducing cost. One way is tech refresh.\" data-arrow=\"\"><path d=\"M 566.87 307.5 L 734.13 307.5\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 561.62 307.5 L 568.62 304 L 566.87 307.5 L 568.62 311 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 739.38 307.5 L 732.38 311 L 734.13 307.5 L 732.38 304 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Capacity|Configuration\" data-arrow=\"\"><path d=\"M 500.5 343.87 L 500.5 417.5\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 500.5 338.62 L 504 345.62 L 500.5 343.87 L 497 345.62 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Capacity--><g><rect x=\"440.5\" y=\"277.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 450.65 276.5 Q 439.5 276.5 439.5 287.65 L 439.5 301.5 Q 500.5 319.5 561.5 301.5 L 561.5 287.65 Q 561.5 276.5 550.35 276.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"500.5\" y=\"313\">Capacity</text></g></g><!--/pbox--><!----><g data-link=\"Cost|Allocation\" data-arrow=\"\"><path d=\"M 800.5 271.13 L 800.5 197.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 800.5 276.38 L 797 269.38 L 800.5 271.13 L 804 269.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Cost|Price\" data-arrow=\"\"><path d=\"M 800.5 337.5 L 800.5 411.13\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 800.5 416.38 L 797 409.38 L 800.5 411.13 L 804 409.38 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Cost|Configuration\" data-tip=\"Most expensive configuration will increase cost\" data-arrow=\"\"><path d=\"M 770.5 343.87 L 770.5 357.5 Q 770.5 367.5 760.5 367.5 L 510.5 367.5 Q 500.5 367.5 500.5 377.5 L 500.5 417.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 770.5 338.62 L 774 345.62 L 770.5 343.87 L 767 345.62 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Cost--><g><rect x=\"740.5\" y=\"277.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 750.65 276.5 Q 739.5 276.5 739.5 287.65 L 739.5 301.5 Q 800.5 319.5 861.5 301.5 L 861.5 287.65 Q 861.5 276.5 850.35 276.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"800.5\" y=\"313\">Cost</text></g></g><!--/pbox--><!----><g data-link=\"Allocation|Commitment\" data-tip=\"Future VM and K8 Nodes\" data-arrow=\"\"><path d=\"M 800.5 151.13 L 800.5 77.5\" fill=\"none\" stroke=\"#666666\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 800.5 156.38 L 797 149.38 L 800.5 151.13 L 804 149.38 Z\" fill=\"#666666\" stroke=\"#666666\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Allocation|Capacity\" data-tip=\"Newly provisioned VMs tend to be idle. Allocation model captures it.\" data-arrow=\"\"><path d=\"M 800.5 197.5 L 800.5 227.5 Q 800.5 237.5 790.5 237.5 L 540.5 237.5 Q 530.5 237.5 530.5 247.5 L 530.5 271.13\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 530.5 276.38 L 527 269.38 L 530.5 271.13 L 534 269.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Allocation--><g><rect x=\"750.5\" y=\"157.5\" width=\"100\" height=\"40\" rx=\"6\" ry=\"6\" fill=\"#f5f5f5\" stroke=\"default\" pointer-events=\"none\"/><path d=\"M 757.65 156.5 Q 749.5 156.5 749.5 164.65 L 749.5 173.5 Q 800.5 185.5 851.5 173.5 L 851.5 164.65 Q 851.5 156.5 843.35 156.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#585858\" font-family=\"Helvetica\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"800.5\" y=\"183\">Allocation</text></g></g><!--/pbox--><!--pbox:Commitment--><g><rect x=\"750.5\" y=\"37.5\" width=\"100\" height=\"40\" rx=\"6\" ry=\"6\" fill=\"#f5f5f5\" stroke=\"default\" pointer-events=\"none\"/><path d=\"M 757.65 36.5 Q 749.5 36.5 749.5 44.65 L 749.5 53.5 Q 800.5 65.5 851.5 53.5 L 851.5 44.65 Q 851.5 36.5 843.35 36.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#585858\" font-family=\"Helvetica\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"800.5\" y=\"63\">Commitment</text></g></g><!--/pbox--><!----><g data-link=\"Configuration|Inventory\" data-arrow=\"\"><path d=\"M 566.87 447.5 L 710.5 447.5 Q 720.5 447.5 720.5 457.5 L 720.5 551.13\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 561.62 447.5 L 568.62 444 L 566.87 447.5 L 568.62 451 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 720.5 556.38 L 717 549.38 L 720.5 551.13 L 724 549.38 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Price|Allocation\" data-arrow=\"\"><path d=\"M 860.5 432.5 L 870.5 432.5 Q 880.5 432.5 880.5 422.5 L 880.5 187.5 Q 880.5 177.5 870.5 177.5 L 856.87 177.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 851.62 177.5 L 858.62 174 L 856.87 177.5 L 858.62 181 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Price|Value\" data-arrow=\"\"><path d=\"M 830.5 477.5 L 830.5 507.5 Q 830.5 517.5 840.5 517.5 L 870.5 517.5 Q 880.5 517.5 880.5 527.5 L 880.5 551.13\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 880.5 556.38 L 877 549.38 L 880.5 551.13 L 884 549.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Price--><g><rect x=\"740.5\" y=\"417.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 750.65 416.5 Q 739.5 416.5 739.5 427.65 L 739.5 441.5 Q 800.5 459.5 861.5 441.5 L 861.5 427.65 Q 861.5 416.5 850.35 416.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"800.5\" y=\"453\">Price</text></g></g><!--/pbox--><!----><g data-link=\"Configuration\" data-arrow=\"\"><path d=\"M 500.5 477.5 L 500.5 507.5 Q 500.5 517.5 490.5 517.5 L 440.5 517.5 Q 430.5 517.5 430.5 527.5 L 430.5 551.13\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 430.5 556.38 L 427 549.38 L 430.5 551.13 L 434 549.38 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Configuration|Compliance\" data-arrow=\"\"><path d=\"M 500.5 477.5 L 500.5 507.5 Q 500.5 517.5 490.5 517.5 L 290.5 517.5 Q 280.5 517.5 280.5 527.5 L 280.5 551.13\" fill=\"none\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 280.5 556.38 L 277 549.38 L 280.5 551.13 L 284 549.38 Z\" fill=\"#000000\" stroke=\"#000000\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Configuration|Performance\" data-tip=\"Most expensive configuration should result in improved performance\" data-arrow=\"\"><path d=\"M 499.06 417.08 L 499.78 417.09 Q 500.5 417.1 500.5 407.1 L 500.5 377.5 Q 500.5 367.5 490.5 367.5 L 240.5 367.5 Q 230.5 367.5 230.5 357.5 L 230.5 343.87\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 230.5 338.62 L 234 345.62 L 230.5 343.87 L 227 345.62 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Configuration--><g><rect x=\"440.5\" y=\"417.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 450.65 416.5 Q 439.5 416.5 439.5 427.65 L 439.5 441.5 Q 500.5 459.5 561.5 441.5 L 561.5 427.65 Q 561.5 416.5 550.35 416.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"500.5\" y=\"453\">Configuration</text></g></g><!--/pbox--><!----><g data-link=\"Configuration|Sustainability\" data-arrow=\"\"><path d=\"M 500.5 477.5 L 500.5 507.5 Q 500.5 517.5 510.5 517.5 L 560.5 517.5 Q 570.5 517.5 570.5 527.5 L 570.5 551.13\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 570.5 556.38 L 567 549.38 L 570.5 551.13 L 574 549.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Security--><g><rect x=\"370.5\" y=\"557.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 380.65 556.5 Q 369.5 556.5 369.5 567.65 L 369.5 581.5 Q 430.5 599.5 491.5 581.5 L 491.5 567.65 Q 491.5 556.5 480.35 556.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"430.5\" y=\"593\">Security</text></g></g><!--/pbox--><!----><g data-link=\"Inventory|Sustainability\" data-arrow=\"\"><path d=\"M 660.5 587.5 L 636.87 587.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 631.62 587.5 L 638.62 584 L 636.87 587.5 L 638.62 591 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Inventory--><g><rect x=\"660.5\" y=\"557.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 670.65 556.5 Q 659.5 556.5 659.5 567.65 L 659.5 581.5 Q 720.5 599.5 781.5 581.5 L 781.5 567.65 Q 781.5 556.5 770.35 556.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"720.5\" y=\"593\">Inventory</text></g></g><!--/pbox--><!----><g data-link=\"Price|Performance\" data-tip=\"The better the Performance SLA, the higher the price.\" data-arrow=\"\"><path d=\"M 770.5 411.13 L 770.5 397.5 Q 770.5 387.5 760.5 387.5 L 210.5 387.5 Q 200.5 387.5 200.5 377.5 L 200.5 337.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 770.5 416.38 L 767 409.38 L 770.5 411.13 L 774 409.38 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Sustainability--><g><rect x=\"510.5\" y=\"557.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 520.65 556.5 Q 509.5 556.5 509.5 567.65 L 509.5 581.5 Q 570.5 599.5 631.5 581.5 L 631.5 567.65 Q 631.5 556.5 620.35 556.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"570.5\" y=\"593\">Sustainability</text></g></g><!--/pbox--><!----><g data-link=\"Buffer|Allocation\" data-arrow=\"\"><path d=\"M 700.5 177.5 L 744.13 177.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 749.38 177.5 L 742.38 181 L 744.13 177.5 L 742.38 174 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!----><g data-link=\"Buffer|Utilization\" data-arrow=\"\"><path d=\"M 600.5 177.5 L 556.87 177.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 551.62 177.5 L 558.62 174 L 556.87 177.5 L 558.62 181 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Buffer--><g><rect x=\"600.5\" y=\"157.5\" width=\"100\" height=\"40\" rx=\"6\" ry=\"6\" fill=\"#f5f5f5\" stroke=\"default\" pointer-events=\"none\"/><path d=\"M 607.65 156.5 Q 599.5 156.5 599.5 164.65 L 599.5 173.5 Q 650.5 185.5 701.5 173.5 L 701.5 164.65 Q 701.5 156.5 693.35 156.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#585858\" font-family=\"Helvetica\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"650.5\" y=\"183\">Buffer</text></g></g><!--/pbox--><!----><g data-link=\"Share|Performance\" data-arrow=\"\"><path d=\"M 60.5 197.5 L 60.5 297.5 Q 60.5 307.5 70.5 307.5 L 134.13 307.5\" fill=\"none\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/><path d=\"M 139.38 307.5 L 132.38 311 L 134.13 307.5 L 132.38 304 Z\" fill=\"#6482b9\" stroke=\"#6482b9\" stroke-miterlimit=\"10\" pointer-events=\"none\"/></g><!--pbox:Share--><g><rect x=\"10.5\" y=\"157.5\" width=\"100\" height=\"40\" rx=\"6\" ry=\"6\" fill=\"#f5f5f5\" stroke=\"default\" pointer-events=\"none\"/><path d=\"M 17.65 156.5 Q 9.5 156.5 9.5 164.65 L 9.5 173.5 Q 60.5 185.5 111.5 173.5 L 111.5 164.65 Q 111.5 156.5 103.35 156.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#585858\" font-family=\"Helvetica\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"60.5\" y=\"183\">Share</text></g></g><!--/pbox--><!--pbox:Value--><g><rect x=\"820.5\" y=\"557.5\" width=\"120\" height=\"60\" rx=\"9\" ry=\"9\" fill=\"#fff2cc\" stroke=\"#d6b656\" pointer-events=\"none\"/><path d=\"M 830.65 556.5 Q 819.5 556.5 819.5 567.65 L 819.5 581.5 Q 880.5 599.5 941.5 581.5 L 941.5 567.65 Q 941.5 556.5 930.35 556.5 Z\" fill=\"url(#mx-gradient-ffffff-0.9-ffffff-0.1-s-0)\" stroke=\"none\" pointer-events=\"none\"/><g fill=\"#774400\" font-family=\"Helvetica\" font-weight=\"bold\" pointer-events=\"none\" text-anchor=\"middle\" font-size=\"13px\"><text x=\"880.5\" y=\"593\">Value</text></g></g><!--/pbox-->";
