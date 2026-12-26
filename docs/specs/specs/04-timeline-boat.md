# Spec 04 — Path timeline with boat interaction (the hero scene)

> **Change of 2026-12-16 (Arthur, comment on the site mockup):** a card of the step list opens the step’s details and no longer moves the boat (see Step list). The French copy of the scene uses “vous” (GLOBAL).
>
> **Status (2026-12-14):** the mechanics below come from the brainstorm with Arthur and its playable prototype (version 19, 2026-12-14). **Must** items were asked for or approved by Arthur; on 2026-12-14 he validated the five decisions that closed the last open points. **Recommendation** items are details of the prototype that he has not confirmed one by one: build them as written unless he says otherwise. **TO DEFINE** items are open: do not decide them alone (none is left in this spec). The prototype (Claude Design canvas “Mécanique du bateau, propositions”) is the reference for look, motion and feel; this spec is the reference for behaviour.

## Final need
The path timeline is a scene: a **sailboat pushed by the wind** across a lively sea, from one step of Arthur’s path to the next. The boat personifies Arthur’s work and must leave a mark: taste, originality, care for well-made things. It is the site’s flagship element and, since 2026-12-13, **the scene is the hero**: it opens the page.

## Quality bar (Must)
- **Premium, Apple-level craft and motion.** Flat, basic, or “template” renderings are explicitly rejected (two prototypes were judged “cheap”, including a sober realistic one).
- **Art direction: minimalist, stylised (not realistic) with graphic charm, and a lively, choppy sea.** Not a busy cartoon illustration. Every element of the scene (markers, landscape, labels) speaks the site’s visual language (Spec 12): sky/slate palette, system fonts, monospace lowercase kickers, pill buttons, 1px borders, no shadow, no glow.
- **More life, without overloading** (Arthur’s words): additions stay subtle.
- Light, fluid, 2D only.

## Placement
- **Must (Arthur, 2026-12-13):** the boat scene **is the hero** and the site’s flagship element. There is no code snippet in the hero.
- Layout retained with Spec 03: the scene opens the page, **full-bleed, directly under the header**, at its **starting step**. The first gesture of the site is setting sail, and the voyage happens **in place**, without jumping to another section.
- At the starting step the scene carries the **identity layer** of Spec 03 (kicker, name as the page’s `h1`, sentence, CTAs) in place of a step text, and **one** start control under the moored boat (see Mechanics). Nothing of that layer sits behind the sails.
- **Must (Arthur, 2026-12-13): the name stays at the departure port.** The identity layer belongs to the starting place. When the boat leaves, the layer and the start control slide away with the pier, as part of the landscape, and are not shown at the other steps. Sailing back to the starting step brings them back the same way. Contact and CV keep a permanent home in the header (Spec 03).
- **Must (Arthur, 2026-12-14):** the layer and the control fade out while they slide and are gone by mid-crossing. While the boat is moored, the timeline chrome (mini-map, legend, previous/next arrows) and the step text are hidden. The chrome fades in during the first crossing and the step text appears on arrival. On the way back, the step text leaves as soon as the return starts.
- **Must (Arthur, 2026-12-13): the step list sits directly under the scene, ahead of Projects**, as in the prototype: the full path follows the hero. **Recommendation:** the scene and the list form one path section (`#path`, Spec 02), the first of the page. A card of the list opens its step’s details (see Step list).
- **Recommendation:** the scene fills the first screen. From about 75rem the banner is as tall as the viewport minus the header, between 33rem and 50rem, with the identity layer and the step text in the sky beside the boat. Below 75rem the top 18.75rem of the banner is a text zone (identity layer at the port, then mini-map and step text) and the scene plays below it, between 18.75rem and 30rem tall.
- **Must (Arthur, 2026-12-14):** phones with a short visible height (under about 650px) keep the same layout. There the hero is taller than the first screen: name, CTAs and sails are visible at once, and the start control comes with a slight scroll (Spec 03 accepts this for now). No special layout is built for them.

## Scene (Must)
- **Carousel centred on the current step’s marker.** The boat stays near the centre, takes the lead when the wind rises, then the view catches up. The landscape scrolls behind in **parallax**.
- **Depth:** far plane (home coast with **a lighthouse**, wind turbines, sun or moon), middle distance (islets), foreground (the step markers).
- **Banner format.** The current step’s content sits **next to the boat**, in the sky on wide screens (from about 75rem): kicker with step type and position (“step 3 of 11”), title, organisation, dates, place, parallel periods, **keywords**, “Learn more”. On narrower screens it sits in the text zone above the scene, under the mini-map, without the keywords, which stay in the step list and the details (**Recommendation**).
- **Nothing sits behind the sails at rest.**
- A sailboat with a **helmsman at the tiller**. Time passing is carried by him: he is animated and **grows up** from step to step (a child at the starting step). **Recommendation:** in a taller banner the boat grows a little, to keep its place as the flagship.
- **Day and night follow the theme, not the voyage:** day scene in the light theme, night scene in the dark theme. The lighthouse **blinks**; its beam shows at night only.
- **The accent colour is the scene’s light (Arthur, 2026-12-17):** he asked that the site’s accent colour (Spec 12) be carried into the scene, **respecting the scene’s design**. **Recommendation (mockup v5):** the accent colours what gives light, and nothing else: the sun, the lamp and the beam of the lighthouse, the lit windows, the lamps of lit buoys and ports and their rays. Sails, flags, pennants, sea and sky stay sky and slate, and the moon stays pale. With the accent set to “none”, the scene keeps the colours of the prototype. The accent is a token.
- At rest: a lively, choppy sea with gentle continuous motion.

## Steps and markers (Must)
- Steps come from the single path data source (Spec 06), **ordered by start date**. Student jobs are separate steps, not merged.
- The voyage starts at a **starting point** before the first step (boat moored at a bare pier) and ends at a **final port of call** that is not a buoy: “Et si je faisais escale chez vous ?” (i18n), with the contact action (Spec 09) and its own illustration.
- **One marker per step type:** education, student job and internship are three different **buoys**; real jobs are **ports** (pier and harbour office) with crewmates on the pier, to show teamwork. The crewmates wear **no cap**: the cap is the sailor’s alone (Arthur, 2026-12-17, about the characters of the recommendations; extended to the scene by the mockup v4, Spec 20). Buoy lights **blink** once lit. Exact shapes are those of the prototype (**Recommendation**).
- **Arthur’s own business is a step of its own type** (Arthur, 2026-12-13): his activity as a professional DJ, run as a small business alongside his engineering studies and his apprenticeship. **It starts in January 2025 and is still running, at a strongly reduced pace** (Arthur, 2026-12-14): its period is open-ended, like that of his current job. **Recommendation** (prototype): its marker is a small moored boat flying his flag, among the buoys (a nod to the French “mener sa barque”), and its period holds by a chain and an anchor, like the lit buoys. Its title and its texts are placeholders to confirm with Arthur; the prototype’s summary says in one sentence that the activity goes on today at a much reduced pace. His public post speaks of three years behind the decks, so the text states no duration until he settles it.
- Each step carries its number in the scene.
- Volume today: **11 steps** (3 education, 3 student jobs, 2 internships, 2 jobs, 1 business of his own), plus the starting point and the final port of call. Adding or removing a step needs no redesign.

## Periods and simultaneity (Must)
- A step spans a **period**, and periods **overlap** (studies, student jobs, an internship during the apprenticeship). This is visible **in the scene itself**, not only in the mini-map.
- In the scene, each running period is a chain-like line in the sea, from its marker to its end. The end tells the type: a **fishing trap** for student jobs, an **anchor** for buoys with a light (education, internships), a **bollard** for ports (the bollard is the prototype’s choice). The step number sits **on the line just before its end**, so the trap, anchor or bollard stays fully visible. End dates and names of parallel periods are labelled where there is room.
- **Recommendation** (prototype): a period that is still running today (the current job, the own business) has no end marker. Its line in the sea fades out towards the final port of call, its end label reads “today”, and its lane in the mini-map ends with an arrow. Its island stays in the wake up to the last step.
- The current step’s text names what runs in parallel.

## Mini-map (Must)
- A timeline-shaped mini-map sits **above the boat**: one water line, one stop per step with a **centred icon per step type** and a **short title**, year marks, a small boat on the current stop. Arthur likes it as it is in the prototype; an earlier Gantt-like version was rejected as “too back-office”.
- **What happened at the same time must be visible in it** (Arthur’s ask). In the prototype: rings on the stops that run in parallel with the current one, and one thin lane per period under the water line.
- Selecting a stop sails there (see multi-step moves). On narrow screens the mini-map scrolls horizontally (**Recommendation**).
- A **legend** is incorporated in the scene (seven entries in the prototype: the five step types, a period, a parallel period). **Recommendation** for its place: in the sky on wide screens, a strip under the scene otherwise.

## Mechanics (Must)
- **It is the wind, not a wave, that moves the sailboat.** A gust (risée) fills the sails and pushes the boat **exactly one step**. The whole boat leans with the gust (sails stay rigid: they never flap or deform), rides the waves, then the wind drops. Wind is drawn with 2–3 small wind lines at most.
- **Setting sail:** a click or tap **in the scene** (the gust rises where the visitor clicked) **and** a visible start control. Wind from behind moves the boat forward one step; **headwind** (a click ahead of the boat) sends it back one step.
- **Label of the start control (Arthur, 2026-12-13): “Naviguer”** (“Sail” in English, as in Spec 03), no longer “Lever le vent”. The wording must be obvious to a visitor. The mechanic itself does not change.
- **The start control grows, then returns to its normal size, so that the visitor understands it must be clicked; same for the contact action of the final port of call** (Arthur, 2026-12-13). **Must (Arthur, 2026-12-14, who found the prototype’s button “perfect”):** a gentle loop, scale 1 to 1.14 and back every 3 seconds, starting shortly after load and stopping at the first interaction with the scene. The contact action does the same at the final port of call, until it is used.
- **Visible previous/next arrows** guide visitors who have not understood the wind.
- A short **demo animation** at the start shows that one steers by creating wind where one clicks. A line beside its pointer says it in words (Spec 03).
- **One interaction, one step:** repeated clicks never queue several steps, and the controls are disabled until the boat has arrived.
- **Multi-step moves** happen only through the mini-map (since 2026-12-16 a card of the step list opens the details instead, see Step list): the boat sails there with chained gusts. Arthur asked for “a big wave” on such a hop. **Must (Arthur, 2026-12-14):** the form of the prototype, a larger swell that carries the boat while the gusts push it, and nothing more.
- A click in the water makes a **splash**. **Recommendation:** it still raises the wind.
- Boat position, current step, mini-map and step list stay in sync.

## Life in the scene (Must, kept subtle)
- Other boats in the background, animated; birds and fish; discreet larger fauna (in the prototype: a whale and its calf, dolphins on long hops, a seal, a cormorant, a turtle off the first stop abroad, a message in a bottle at the last port of call). With reduced motion there is no leaping fish, no dolphin and no whale, and the other animals stand still.
- **One illustration per economic sector** of a step, placed on the sides and in the background (in the prototype, an island behind the marker: fast food, DIY store, software office, factory, an open-air stage for music, a city skyline abroad). For Enedis: **more wind turbines and a representation of the electricity grid**. Education steps share **one common background element** (a school in the prototype) and show a **graduate cap**.
- Arthur asked to **leave the islands behind in the scene rather than make them disappear**. Reading used in the prototype (**Recommendation**): the landscape already there (coast, islets) never vanishes, illustrations are additions.
- **Islands of periods that are still running stay visible in the background** (Arthur, 2026-12-12): smaller and paler, they sink only when their period ends.
- **These islands do not move to the background by themselves: the boat passes in front of them** (Arthur, 2026-12-13, who found the earlier motion illogical). Reading used in the prototype (**Recommendation**): the island keeps its place in the landscape; when the boat leaves, it scrolls behind the sails with the landscape, then stays in the boat’s wake and recedes a little more at each later step. Only islands already visited stay.
- The stay **abroad** stands out, with its own skyline and fauna. **Recommendation:** the home coast is left behind there, and its lighthouse joins the islands in the wake.
- On steps in IT, a **Mac laptop sits on the boat**. **Must (Arthur, 2026-12-14):** the graduate cap sits both on the school and on the sailor at education steps.

## Recommendations at the ports
- **Must (Arthur, 2026-12-14):** recommendations appear in the scene, as **speech bubbles on the characters of a port** who recommend him, and in the site; each one is a short quote, a PDF letter, or both.
- **Must (Arthur, 2026-12-14):** the characters look like they are talking (a small animated “...” bubble that wiggles and scales, opening on an invitation to click); the full bubble belongs to the scene, attached to its speaker; two recommendations at one step sit on two different characters; a buoy step can speak too, through a character clinging to the buoy.
- **Recommendation** (prototype version 19): rhythm, wording, placement above the speaker’s head, keyboard and touch equivalents. Full behaviour, data, letters and authors’ consent: **Spec 20**.

## Step list and details (Must)
- **All education and experience steps stay readable at all times** (titles, organisations, dates): every step is listed as a card with the scene, the current one highlighted. The scene never hides the information.
- Hover or focus marks a card without unfolding anything over its neighbours (below; this replaces “a card grows on hover”, 2026-12-11).
- **Hover must be obvious, and the section must have character (Arthur, 2026-12-17 evening, on the mockup v7: for the steps “it is not yet clear enough when one passes over them” and the steps part “still has no character”).** **Must:** a hovered or focused card is unmistakable at a glance, by more than a border colour; the step list has an identity of its own, tied to the scene. A catchphrase sits under the title (“Du fast-food à la gestion de projet, toutes mes escales.”, decision 84, wording to confirm), which does not explain the interface (Spec 12). The answer of the mockup v8 (a small boat sailing along a wave line inside each card) is withdrawn: see the next point.
- **No boat in the cards, no overlap on hover (Arthur, 2026-12-17 21:10, on the mockup v8: “remove the boat in the card, it does not look good, and the overlap on hover does not look good”, then “rework the steps as well”; his screenshot shows a hovered step card, its small boat touching the “Learn more” pill and its unfolded panel covering the card below).** **Must:** no boat or wave line inside the step cards; hovering or focusing a card does not cover its neighbours. My reading, to confirm with him: this replaces “a card grows on hover” (2026-12-11): the intermediate information is no longer unfolded over the next cards. **Recommendation (mockup v9):** each card opens with a band of sea whose bottom edge is a wave (the wave of the site’s water lines), holding the number, the category and the “Learn more” pill; the band is pale for a step to come, denser for a past step, full for the current one, whose number takes the accent colour. The title, organisation and dates sit below; from two columns on, the summary is read in the card (three lines at most); place, parallel steps and tags stay in the modal. On hover or keyboard focus the card lifts slightly with a sea-tinted shadow and a primary border, its band deepens and its wave rolls, its title takes the primary text colour and its pill fills. Reduced motion: no lift, no rolling. The catchphrase under the title stays.
- **Must (Arthur, 2026-12-16): activating a card, anywhere on it, opens the step’s details** (the “Learn more” modal below) **and no longer moves the boat.** The boat is moved by the scene’s own controls and the mini-map. **Recommendation:** the card keeps one focus stop, its title, and the rest of the card forwards the click.
- “Learn more” opens the step’s details in a modal, `?step=<id>` (Spec 02). The scene pauses behind the modal.

## Mobile / touch / keyboard
- **Must:** interaction is obvious on touch, with no reliance on hover; touch targets are at least 44px (Spec 13); the scene never breaks on small screens and the step list stays fully readable.
- **Recommendation** (as in the prototype; Arthur has not reviewed it on a phone): same metaphor on every width, the scene stays a horizontal carousel under its text zone (see Placement), and the step list stacks. On narrow screens (under about 800px) the current island rises on the other side of the boat.
- **Must (Arthur, 2026-12-14):** on those narrow screens there is no room for a wake behind the boat, so an island is shown at its own step only: it goes down when the boat leaves, like any island whose step is over, and does not come back. Periods that run on stay readable through their lines in the sea, the lanes of the mini-map and the step text.
- Keyboard: every control is reachable and named (start control, arrows, mini-map stops, cards, “Learn more”). Reading and tab order at the port follow Spec 03. Focus is never lost when the port layer leaves or returns (Spec 13): in the prototype it passes from the start control to the next arrow, and back on return. Step changes are announced to assistive technology. No global key capture.

## Reduced motion (Must)
- No gust, boat, sea or fauna motion: the scene is a static illustration, step changes are instant, islands sit directly in their place.
- The identity layer disappears and reappears without sliding (Spec 03), and the controls do not grow.
- A **discreet notice** in the scene says that animations are off because reduced motion is on.

## Rendering and performance
- 2D only. **No Three.js / WebGL / heavy 3D**, and no animation library unless proven necessary (Spec 18).
- **Rendering technique. Must (Arthur, 2026-12-14): the single 2D canvas of the prototype**, in place of the earlier rule (SVG + CSS transforms). The look and the motion Arthur shaped version after version come from that engine: about 30 frames per second at rest, paused off-screen and behind a modal, with a scene script of about 50 KB compressed, a third of the Spec 18 JavaScript budget. The canvas only draws the picture: every piece of information stays in HTML (see Semantics and indexing), so the choice costs nothing in indexing or accessibility, whereas an SVG rewrite would mean redrawing the scene and tuning its motion again. The scene script loads after the first paint, and **draws in a worker on an `OffscreenCanvas`** where the browser has one (README decision 35): drawing on the main thread blocked it 8 to 12 ms a frame on an emulated phone, against the total blocking time budget of Spec 18. Browsers without it draw on the main thread. **Pace (V2, issue 226, README decision 101):** the scene goes by the clock, not by the frames of the display: 30 frames per second at rest and 60 at most under way, whatever the display. When the median of 60 draws goes over 12 ms, its resolution goes down one step (2, 1.5, 1) for as long as the page lives, never up again (**Recommendation (V2)**, the default of `docs/plan/PLAN-V2.md`).
- Because the scene is the hero: the identity text is server-rendered HTML and is the LCP. The scene’s script must not block or delay it, and nothing shifts when the scene starts (reserve its box; sky and sea colours as static background before the first frame). **Still scene (Arthur, 2026-12-26, decision 115, Spec 24):** until the first frame, the first HTML shows the port and the moored boat, still, at the place where the engine draws them; it leaves in a fade of 150 ms.
- Step texts, mini-map, legend and step list are real HTML, not pixels. Motion is progressive enhancement: without JavaScript the page still shows the identity layer and the full step list.
- Continuous motion pauses when the scene is off-screen or idle (Spec 18).

## Semantics and indexing
**Must (Arthur, 2026-12-14):** the site is built as semantic web, so that its information is indexed automatically and ranks well. For the scene this means:
- **The picture carries no information of its own.** Every fact the scene shows (step type, title, organisation, dates, place, parallel periods, keywords, details) is text in the statically generated HTML, readable without JavaScript. The step list of Spec 06 (Semantic HTML) is the indexable source of the path; the step text beside the boat, the mini-map and the legend are HTML too. **As built (#146, decision 58):** the chrome (arrows, mini-map, bubbles, legend) is created when the boat first starts to leave the port, not in the first HTML: hidden and inert while moored, it repeated the step list and cost the load about 160 nodes and their hydration.
- The canvas has no text of its own and is hidden from assistive technology; the scene’s controls (start control, arrows, mini-map stops) are real buttons or links with names (Spec 13).
- **Recommendation:** the details opened by “Learn more” are in the page’s HTML, not fetched or built on demand.
- One heading outline: the name is the page’s `h1` (Spec 03), the path section has one heading, each step of the list has its own.
- Structured data for the path (JSON-LD) is generated at build from the same single file: see Spec 06 (Semantic web) and Spec 15. Nothing is written by hand for the scene.

## Data expected
Per step: step type among education / student job / internship / job / own business (drives the marker), short label for the mini-map, place, keywords, end date (the period), `abroad` flag, IT flag, sector illustration key, crew presence for ports. All of it is defined in **Spec 06** (stored fields or derived values: abroad from the country, crew from the `job` kind); values stay in the single path file.

## Points to watch in the final build (Must, Arthur, 2026-12-14)
Arthur reviewed prototype version 19 as “almost perfect” and stopped prototype work there: these two details are **not fixed in the prototype** and must be right in the site.
- **Start control “Naviguer”: vertical position.** It must sit centred in height between the bottom of the boat and the bottom of the window (the visible bottom of the hero), at every screen size. In the prototype it is not.
- **Character at a buoy** (recommendations, Spec 20): the character must hold on to the buoy’s **flag pole**. In the prototype it floats beside the buoy without gripping the pole. **Arthur, 2026-12-24 (“retravaille le bonhomme pour faire en sorte qui soit accrhoché au mat de la boué”): redrawn in the mockup that day.** It was first drawn standing on the buoy; **at 14:23 he asked for it astride the buoy and waving** (“Fait en sorte qu'il soit a cheval sur la bouée et qu'il fasse coucou”). At 14:58, on the arm stretched to the pole: “Pour le bonhome fat en sorte que ces jambe soit autour du mat la ça fait un grand bras”. The character now **sits against the mast, knees up and legs around it** (on the drum of a student-job buoy, on the gunwale of the skiff; on the float against the tower of a buoy with a light), keeps a hand close on the mast and waves when the boat arrives, on the side away from the pennant; it rides and tilts with the buoy. Drawing and bubble rules: Spec 20, “Character at a buoy”.

## Acceptance criteria
- On first load the scene is at its starting step with the identity layer and a single “Naviguer” control; using it moves the boat to the first step in place, and the identity layer stays behind at the port.
- Sailing back to the starting step brings the identity layer and the control back.
- The “Naviguer” control is vertically centred between the bottom of the boat and the bottom of the window; a character at a buoy sits against its mast, legs around it (see Points to watch).
- The step list comes directly under the scene, before the Projects section.
- One interaction moves exactly one step, forward or back; hammering the scene or a control never skips steps.
- The mini-map reaches any step; a card opens its step’s details without moving the boat; boat, mini-map, step text and list always show the same current step.
- Overlapping periods are visible in the scene and in the mini-map.
- With JavaScript off, the page still shows the identity layer and the full step list with every fact of the path; nothing the scene shows exists only as pixels.
- Where there is room behind the boat, an island whose period is still running is never seen moving by itself: the boat sails past it and leaves it in its wake. Where there is none (narrow screens), an island shows at its own step only.
- The start control and the final contact action grow and return to their normal size until they are used.
- The light theme shows the day scene, the dark theme the night scene; every text on the scene passes AA in both.
- Keyboard-only and reduced-motion visitors reach every step and its details; focus is never lost when the port layer leaves or returns; the reduced-motion notice shows and nothing grows or slides.
- No 3D stack; the Spec 18 budgets hold with the scene as hero.
- Works in both locales.

## Open points
Nothing is left **TO DEFINE** here. On 2026-12-14 Arthur asked to frame everything at once and validated the five decisions proposed for the former open points, now marked **Must** above: the prototype’s single 2D canvas, with every piece of information in HTML; the moored state; on narrow screens, an island shown at its own step only, and short phones keeping the same layout; the “big wave” as in the prototype; the graduate cap in both places.

Content Arthur still has to provide (it goes in the path file of Spec 06, not in this spec): the wording of the own-business step (its period is settled: from January 2025, still running); the final texts of the step details.

## Dependencies
Specs 01, 02, 03, 06, 09, 12, 13, 15, 18, 20.
