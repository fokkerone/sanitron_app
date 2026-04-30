# PRODUCT VISION PROMPT — SANITRON

1. Product Name

Sanitron

2. Vision Statement

Sanitron is a centralized platform for monitoring and optimizing decentralized toilet-based micro power plants.
The application transforms sanitation infrastructure into a transparent, controllable, and measurable source of energy—making visible how wastewater converted with micro water turbines to energy.

Inspired by emerging research on energy recovery from wastewater water turbines, Sanitron unlocks a largely untapped energy source and brings it into the digital age.

3. Problem
   • Decentralized toilet power systems are difficult to monitor at scale
   • No unified overview of energy production and system health
   • Failures (e.g., blockages, odor issues, system downtime) are detected too late
   • Operators lack actionable insights into performance and efficiency

4. Solution

A responsive web-based monitoring platform (desktop and mobile) that:
• Provides a real-time overview of all connected toilet power plants
• Displays energy production and operational data
• Tracks system health, including odor levels and errors
• Enables fast navigation from system-wide overview to individual plant details

5. Core Features for the web App of Sanitron
   5.1 App Dashboard The Sanitron webapp offers a dashboard with a large graph and kpis very like in the inspirarion screen dash.jpg
   the ui sticks to design.md guidlines no other colors are allowed. The Graph shows the overall production of all mirco toilet turbines
   is filterable by contry, region, customer, client, and all states lake errors, warnings etc.
   The Kpi shows the central key information about the Plant farm. Error, savingsof CO2, ROI, Money, GWatts etc.
   Below is a large datagrid (tanstack table) with a list of all turbines. also filterable. Every line is linked to the detail Turbine page.
   5.2. The app navigation is a left sided icon bar like in the nav.jpg example inspiriation. Links hare dashboard, turbine. Workorders. profile. A breadcrumb shows the exact point inside the app. and sits abouve the page title

   5.3 The turbine detail page shows all informations about the actual turbine. Graph view. and Kpis. Errors Warings, etc.
   A list shows all previoouns incidents and workorders. The user should create a workorder from a CTA. for every incidient. The list should be filterable. and conected to a specific workorder detailpage. it should look like a ghant chart like in the inspiration workorder.jpg use https://www.kibo-ui.com/components/gantt for this view

   5.4 Workorder page shows all workorders and detail workorder route. (linked from turbine)
   the workorder shows a gantt plan of all workworders and workorders are linked to a the detail workorder route. a Workorder detail shows all information a workorder needs. like worker, time. material. Trubine. etc

   5.5 Profile page the profile page shows all informations like in the nav.jpg example page for the loogged in sanitron client/user.

   All the rest should be clearified wen we build the the prototype

the main page should have a login and register section to get to the later developed.
we will create this in a another designOS Design Sprint.

use shadcn, recharts, weggl three js fiber react, for the Frontednd code. follow the best awesome standards on how rto create the app as a REact Expers super UI designer. asked me for best ui shadcn compennets registries to solve an issue with best premade componenert for specific task for the rest shadcn baic components
