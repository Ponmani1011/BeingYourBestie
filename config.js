/**
 * HIBESTIE — "Being your Bestie"
 * Vivid, visual, uncategorized cinematic narration written from Ponmani to Appu.
 * Every act advances ONLY when the user clicks the scene button (never auto-skips).
 */

window.BESTIE_FILM = {
  meta: {
    title: "Being your Bestie",
    subtitle: "Ponmani × Annamol (Appu)"
  },

  music: {
    happy: {
      id: "happy",
      title: "Marandhu Pochu",
      subtitle: "Flute Version",
      src: "audio/Track1.mpeg"
    },
    emotional: {
      id: "emotional",
      title: "Osaka",
      subtitle: "Anirudh Version BGM",
      src: "audio/Track1.mpeg"
    }
  },

  /**
   * 3D animated memory slides (shown after clicking "So...")
   */
  memorySlides: [
    { src: "characters/duo-school.png", caption: "Where it all began" },
    { src: "characters/duo-college.png", caption: "Same heart, always" },
    { src: "characters/atr-corridor.png", caption: "Corridor laughs" },
    { src: "characters/atr-dance.png", caption: "Pure unstoppable joy" },
    { src: "characters/duo-saree.png", caption: "Always us, forever" }
  ],

  /**
   * Real photos from HIBESTIE/photos/ (shown on the final "Our album" page)
   */
  photoSlides: [
    { src: "photos/image.png", caption: "" },
    { src: "photos/image copy.png", caption: "" },
    { src: "photos/image copy 2.png", caption: "" },
    { src: "photos/image copy 3.png", caption: "" },
    { src: "photos/image copy 4.png", caption: "" },
    { src: "photos/image copy 5.png", caption: "" },
    { src: "photos/image copy 6.png", caption: "" },
    { src: "photos/image copy 7.png", caption: "" },
    { src: "photos/image copy 8.png", caption: "" },
    { src: "photos/image copy 9.png", caption: "" },
    { src: "photos/image copy 10.png", caption: "" },
    { src: "photos/image copy 11.png", caption: "" },
    { src: "photos/image copy 12.png", caption: "" },
    { src: "photos/image copy 13.png", caption: "" }
  ],

  /**
   * Notice: No category badges like "CHAPTER 01 • SAME SCHOOL".
   * Each act opens like a scene in a film — raw, visual, emotional storytelling.
   */
  acts: [
    {
      id: "std6",
      moment: "Sixth Standard",
      musicSlot: "happy",
      bgTone: "linear-gradient(180deg, #162544 0%, #24385c 52%, #6d5b68 82%, #b58d6b 100%)",
      narration: [
        "Sunlight slanted across a dusty wooden bench the morning we met — two girls clicking blue pens, swallowing giggles while chalk squeaked across the board.",
        "I didn't know it yet, Appu, that the fearless girl laughing beside me would become the safest piece of my whole life."
      ],
      nextLabel: "When the bell moved us apart →",
      characters: [
        { who: "ponmani", src: "characters/ponmani-school.png", alt: "Ponmani in school uniform", side: "left", scale: 1 },
        { who: "appu", src: "characters/appu-school.png", alt: "Annamol (Appu) in school uniform", side: "right", scale: 1 }
      ],
      tapLines: {
        ponmani: "I still smile thinking about our very first bench together.",
        appu: "You were already the boldest voice in the room — even at eleven."
      },
      sparks: [
        { x: 50, y: 34, icon: "✒️", note: "Borrowing each other's pens and turning a quiet class into a secret comedy show." },
        { x: 22, y: 27, icon: "🌤️", note: "Dust drifting through the sunlit classroom window while we tried not to laugh out loud." }
      ]
    },

    {
      id: "std7",
      moment: "A Year in Two Uniforms",
      musicSlot: "emotional",
      bgTone: "linear-gradient(180deg, #111d38 0%, #233357 52%, #5c4054 84%, #9c7a62 100%)",
      narration: [
        "In seventh standard the morning bells rang in two different buildings. I sat by a quieter window, saving every ridiculous story in my pocket until I could tell you.",
        "Funny how even a different uniform couldn't teach my heart to stop looking for you first."
      ],
      nextLabel: "Run back to the corridor →",
      characters: [
        { who: "ponmani", src: "characters/ponmani-school.png", alt: "Ponmani missing Appu", side: "far-left", scale: 0.96 },
        { who: "appu", src: "characters/appu-school.png", alt: "Appu in another school", side: "far-right", scale: 0.96 }
      ],
      tapLines: {
        ponmani: "Every funny thing that happened felt half-finished until you heard it.",
        appu: "Even across two schools, you stayed brave and loud enough to reach me."
      },
      sparks: [
        { x: 50, y: 28, icon: "✈️", note: "Imagining paper planes crossing the sky with every secret we hadn't told yet." }
      ]
    },

    {
      id: "std8to10",
      moment: "Back Under One Roof",
      musicSlot: "happy",
      bgTone: "linear-gradient(180deg, #162749 0%, #2c4166 50%, #7d5963 82%, #c99e76 100%)",
      narration: [
        "Then came eighth, ninth, and tenth — the shriek of the recess bell echoed down the stone corridor and we ran straight toward each other like no time had ever been stolen.",
        "Tiny steel tiffins swinging, half the hallway turning around because our laughter simply refused to stay quiet."
      ],
      nextLabel: "Watch the cities drift apart →",
      characters: [
        { who: "ponmani", src: "characters/ponmani-school.png", alt: "Ponmani walking down corridor", side: "close-left", scale: 1.02 },
        { who: "appu", src: "characters/appu-school.png", alt: "Appu laughing down corridor", side: "close-right", scale: 1.02 }
      ],
      tapLines: {
        ponmani: "Five minutes in the corridor with you felt richer than an entire Sunday.",
        appu: "One look from you and I could hear your laugh before you even spoke."
      },
      sparks: [
        { x: 50, y: 31, icon: "🔔", note: "The exact second that bell rang, our feet already knew where to go." },
        { x: 78, y: 28, icon: "😂", note: "Zero secrets, zero filters — just corridor gossip that lasted three years." }
      ]
    },

    {
      id: "std11to12",
      moment: "Midnight Blue Screens",
      musicSlot: "emotional",
      bgTone: "linear-gradient(180deg, #0d162c 0%, #1c2c4d 54%, #4f3b4f 86%, #8d6e5c 100%)",
      narration: [
        "Eleventh and twelfth drew whole highways and different cities between our beds. Still, every night the pale blue glow of our phones painted our ceilings the same color.",
        "We laughed till we couldn't breathe, cried through the heavy nights, argued like stubborn fools — and still never slept without finding our way back to each other."
      ],
      nextLabel: "Step beneath the tree shadow →",
      chatPops: [
        { from: "Appu", text: "don't even ask — sit down, I have the wildest update 😂" },
        { from: "Ponmani", text: "stop hiding it, call me right now. I'm awake." },
        { from: "Both", text: "okay yes we fought for twenty minutes… did you eat? 💜" }
      ],
      characters: [
        { who: "ponmani", src: "characters/ponmani-college.png", alt: "Ponmani texting at night", side: "far-left", scale: 0.98 },
        { who: "appu", src: "characters/appu-school.png", alt: "Appu texting from another city", side: "far-right", scale: 0.98 }
      ],
      tapLines: {
        ponmani: "Across two completely different skies, your name still lit up my phone every single day.",
        appu: "Fights never stood a chance against how deeply we care."
      },
      sparks: [
        { x: 50, y: 29, icon: "🌙", note: "Not a single quiet day — good mornings, breakdowns, memes, and 2 AM comfort." }
      ]
    },

    {
      id: "college",
      moment: "Sunlight Through the Leaves",
      musicSlot: "happy",
      bgTone: "linear-gradient(180deg, #142442 0%, #273e62 50%, #5b5769 80%, #c09973 100%)",
      narration: [
        "Four college years felt like a movie filmed right between two nearby doors — me walking out of BSc CS, you stepping out of BSc IT, both of us drifting to the cool shadow beneath that giant tree.",
        "Small steel tiffins opened side by side, spoons trading bites before the next bell, arguing passionately over a K-drama twist as leaves swayed overhead."
      ],
      nextLabel: "Follow the skyline further →",
      catchable: true,
      catchItems: ["🍱", "🎬", "☕", "🎂", "🎁", "💜", "💬"],
      characters: [
        { who: "ponmani", src: "characters/ponmani-college.png", alt: "Ponmani in pastel blue kurti", side: "left", scale: 1.02 },
        { who: "appu", src: "characters/appu-school.png", alt: "Appu smiling brightly", side: "right", scale: 1.02 }
      ],
      tapLines: {
        ponmani: "If I could freeze one afternoon forever, it would be sharing lunch with you under that tree.",
        appu: "Wait — did you actually pause the K-drama before texting me your reaction?!"
      },
      sparks: [
        { x: 50, y: 24, icon: "🌳", note: "Cool dappled shade, two small tiffins, and nowhere else we'd rather be." },
        { x: 24, y: 34, icon: "🎬", note: "Between lab records and lectures, there was always time to dissect a K-drama scene." }
      ]
    },

    {
      id: "work",
      moment: "Tiruppur ↔ Hyderabad",
      musicSlot: "emotional",
      bgTone: "linear-gradient(180deg, #111c36 0%, #2b3556 50%, #764c5d 82%, #cfa37a 100%)",
      narration: [
        "Work carried you all the way to Hyderabad, where the skyline glows taller at dusk — and watching my boldest girl step into her own chapter makes my chest swell with pride.",
        "I stay right here in Tiruppur, catching myself expecting you to wander casually through my front door unannounced, laughing like you never left."
      ],
      nextLabel: "Sit beside the candlelight →",
      chatPops: [
        { from: "Ponmani", text: "Tiruppur feels quieter without your footsteps… my door is always open 🏡" },
        { from: "Appu", text: "Hyderabad is calling, chello — save the cake knife for when I'm back! 🎂" }
      ],
      characters: [
        { who: "ponmani", src: "characters/ponmani-home-3d.png", fallbackSrc: "characters/ponmani-texting-3d.png", alt: "Ponmani staying home in Tiruppur", side: "solo-hyd-left", scale: 1 },
        { who: "appu", src: "characters/appu-hyderabad-3d.png", fallbackSrc: "characters/appu-texting-3d.png", alt: "Appu heading to Hyderabad with suitcase", side: "solo-hyd-right", scale: 1 }
      ],
      tapLines: {
        ponmani: "Right here in Tiruppur — always waiting with our porch light warm.",
        appu: "Boldly taking on Hyderabad, still one text away every single day!"
      },
      sparks: [
        { x: 22, y: 34, icon: "🏡", note: "Tiruppur — the door stays open whenever you come home unannounced." },
        { x: 78, y: 30, icon: "✈️", note: "Hyderabad — so proud of how bold and fearless you are, Appu!" }
      ]
    },

    {
      id: "finale",
      moment: "Candlelight, Gifts & Forever",
      musicSlot: "emotional",
      bgTone: "linear-gradient(180deg, #152442 0%, #2a3959 48%, #7f4e60 80%, #ddb285 100%)",
      narration: [
        "Every birthday we buried in too many gifts, melting candlewax, and photos where neither of us could stop grinning led right here.",
        "No matter which city you wake up in, how loud the world gets, or how stubborn our next silly fight turns out to be — I am always, quietly and fiercely, right there for you.",
        "I love you, Appu."
      ],
      nextLabel: "Relive it from 6th std ↻",
      isFinale: true,
      characters: [
        { who: "duo", src: "characters/duo-saree.png", alt: "Ponmani and Appu celebrating together", side: "duo-center", scale: 1.06 }
      ],
      tapLines: {
        ponmani: "Always here for you, Annamol. In every season, in every state. I love you. 💙",
        appu: "My boldest bestie, forever and always. Let's cut a hundred more cakes! 🎂💜"
      },
      sparks: []
    }
  ]
};
