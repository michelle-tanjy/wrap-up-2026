# User Prompts History

Chronological record of all prompts given during the creation of the **AI CoE 2026** year-end bonding application.

---

### Prompt 1 — Initial App & Feature Specification
*(Note: Firebase setup was declined prior to implementation, pivoting persistence to local server JSON + `localStorage`.)*

> Use the UI from this but create an entirely different app: I want to build an interactive personal app for internal team year-end bonding session. Users attending the event can join the app and submit content.
>
> The app should have a homepage with 3 main sections that open up into their own page when tapped:
> 1. Ice Breaker
> 2. Dedication Board
> 3. Hope for 2027
>
> Each page has a main feature space with a side sheet that contains Page Header, Page Description, and text field areas that allow users to submit content. Submitted content appears in the featured space. Build each page with the following content:
>
> **Ice Breaker Page**
> * Interaction: Once users tap "Share", the emoji appears on the featured space with other emojis that others have submitted, like a word bubble (in this case, an emoji bubble). When hovered over the bubble, you can see the name of the person who submitted the emoji and an overview of texts from Text field 3.
> * Page header: Emoji Reflections
> * Page description: Share your 2026 in emojis. Choose 1 from your top 3 most used emojis in Google chat to sum up your 2026 in the team. Whether positive or negative, share honestly so we can reflect and build better together!
> * Text field 1 label: Name
> * Text field 2 label: Emoji
> * Text field 3 label: What 2026 moment does it stand for?
> * Button: Share
>
> **Dedication Board Page**
> * Interaction: The featured space displays the name and picture of each team member in a polaroid picture UI. When you tap on the picture, it flips and opens up a modal that looks like a cork board. Submitted content/text appears on the cork board like a pinned note for them. In the side sheet, users can add dedication to team mates and tap "Share" to pin their note to the specific team mate.
> * Page header: Thank your mates!
> * Page description: 2026 was a year of change, and our team grew along with it. Share your gratitude or give words of encouragement to your team to close the year.
> * Text field label: Write your dedication
> * Button: Share
>
> **Hope for 2027 Page**
> * Interaction: Similar to the ice breaker page, users can write a word that describes their wish or hope for the new year. Once they tap "Share", the word appears on the featured space with other words that have been submitted to form a word bubble.
> * Page header: 2027 Word of the Year
> * Page description: The new year is coming in fast. What's ONE word you give yourself to hold onto for 2027?
> * Text field 1 label: Name
> * Text field 2 label: What's your word of 2027?
> * Button: Share

---

### Prompt 2 — Header & Main Page Copy Updates
> Make the following changes:
>
> **In the page top menu bar**
> 1. Change text "gathering" to "AI CoE 2026"
> 2. Remove the pill-shaped "2026 -> 2027" button
>
> **In main page**
> 1. Change text "Saturday, Dec 12 · Year-End Session" to "Tuesday · Dec 15"
> 2. Change text "Your name for this session" to "Add your name"
> 3. Change helper text "Pre-fills your name when you share an emoji, dedication, or 2027 word." to "We'll use this to pre-fill your name during the session."
> 4. Remove "Live board" container
>
> Don't make any other changes besides the ones listed above.

---

### Prompt 3 — Ice Breaker Page Refinements
> Make the following changes:
>
> **In Ice Breaker Page**
> 1. Change text "Team Emoji Bubble" to "Our Bubble Board"
> 2. Change helper text in Emoji text field "Type or pick an emoji (e.g. 🚀)" to "Type your emoji here (e.g. 🚀)"
> 3. Remove all the suggested emojis below emoji text field
>
> Don't make any other changes besides the ones listed above.

---

### Prompt 4 — Team Squad & Card Updates
> Make the following changes to Team Polaroid Wall:
> 1. Change the text "Team Polaroid Wall" to "The Squad"
> 2. Remove the dummy characters and use the following people and their titles:
> * Winson Lim, Head of AI CoE
> * Ryne Cheow, Lead (Product Development)
> * Sip Khoon Tan, Head (Product Design)
> * James Lai, Lead (Product Engineering)
> * Natalya Kosenko, Principal Product Engineer (Agent Ops)
> * Tan Nhu Duong, Lead (Product Engineering)
> * Anh Tuan Nguyen, Senior Product Engineer
> * Jeremy Lin, Product Engineer
> * Hao Xuan Yap, Product Engineer
> * Arijit Mondal, Staff Product Engineer
> * Dellas Chan, Senior Product Engineer
> * Mark Ramirez, Senior Product Engineer
> * Boning He, Product Engineer
> * Zaw Myo Htet, Senior Product Engineer
> * Haylee Lim, Senior Product Designer
> * Peter Talbot, Lead (Product Design)
> * Michelle Tan, Principal Content Designer
> 3. Replace polaroid photos with cards and replace dummy photos with random emojis to represent the people instead.
> 4. Arrange the cards according to names in ascending order (A-Z).
> 5. Change text "Tap any teammate’s polaroid to flip it open and view their cork board notes." to "Tap any teammate to flip open and view their dedications."
>
> Don't make any other changes besides the ones listed above.

---

### Prompt 5 — Git Push Attempt 1
> `git push https://[REDACTED_GITHUB_TOKEN]@https://github.com/michelle-tanjy/wrap-up-2026.git`

---

### Prompt 6 — Git Push Attempt 2
> `git push [REDACTED_GITHUB_TOKEN]@https://github.com/michelle-tanjy/wrap-up-2026.git`

---

### Prompt 7 — Clean Empty State Version
> I want a clean, empty state version of the current site so I can start using it for my team bonding event next Tuesday. Create the empty state version (i.e. no added demo or dummy content) so I can launch this. After you're done, ask me if I want to keep the new empty state version or revert to this demo version if I see anything amiss.

---

### Prompt 8 — Confirm Empty State
> Keep this empty state version.

---

### Prompt 9 — Design Style Reskin (HTML Reference)
> Keep everything but reskin the UI according to the design style attached. After you're done, ask me if I want to keep the new empty state version or revert to this demo version if I see anything amiss.
> *(Attachment: `code.html`)*

---

### Prompt 10 — Header & Main Page "Our 2027" Updates
> Make the following changes:
> **In the page header**
> 1. Remove the red circles logo next to AI CoE 2026
> 2. Change text "2027 Hope" to "Our 2027"
>
> **In the main page**
> 1. Change the section subtitle "03 · Hope for 2027" for to "03 · Looking ahead"
> 2. Change the section title "2027 Word of the Year" to "Our 2027"
>
> Don't make any other changes besides the ones listed above.

---

### Prompt 11 — Design Style Colour Palette Reskin
> Keep everything but reskin the UI according to the design style colour palette attached. After you're done, ask me if I want to keep the new version or revert to this current version if I see anything amiss.
> *(Attachment: `Colour_Palette_ed0fab7f.png`)*

---

### Prompt 12 — Confirm Colour Palette Version
> Keep this version

---

### Prompt 13 — Push Changes to Git
> Push changes to git

---

### Prompt 14 — Collate Prompts
> Collate all prompts that I've given and store into file named prompts.md
