// app/sampleData.js
export const seed = [
  "The Grove",
  "Sea Glass",
  "Orchard House",
  "The Courtyard",
  "Palm Residence",
  "Skyline Loft",
].map((name, i) => ({
  id: i + 1,
  agent: i % 2 ? "Asha Rao" : "Neil Shah",
  name,
  city: ["Lonavala", "Alibaug", "Karjat", "Pune", "Goa", "Mumbai"][i],
  price: [4.8, 6.5, 3.2, 4, 7.2, 2.9][i],
  beds: [4, 5, 3, 4, 5, 2][i],
  area: [3250, 4700, 2100, 3080, 5100, 1260][i],
  photo: [11, 12, 13, 4, 14, 6][i],
  status: "Available",
}));
export const posts = [
  [
    "How to read a floor plan",
    3,
    "Start at the front door. Trace the walk to the kitchen with groceries, then follow the route from each bedroom to the nearest bathroom.",
    "Measure your largest pieces of furniture and mark them to scale. Leave room for a chair to pull out and a wardrobe to swing open.",
  ],
  [
    "Visiting a villa after the rains",
    11,
    "Walk around the edge of the property. Look at the way water moves from the roof to the garden and ask where the drains lead.",
    "Check the approach road as well. Ask neighbours which route they use on a wet evening.",
  ],
  [
    "Where light falls at home",
    1,
    "Visit at two times of day. A room that glows at breakfast may need lamps by mid-afternoon.",
    "Stand where you plan to put your desk. Check for glare on your screen and notice how much of the sky is visible.",
  ],
  [
    "A quieter bedroom",
    8,
    "Close the windows and listen for the lift, the street and shared walls. Repeat with the windows open.",
    "Try a second visit during the evening commute before deciding which bedroom to use.",
  ],
  [
    "Living around a pool",
    0,
    "Look for shade and a dry path from the house. Check how much space is left for seating when the pool is in use.",
    "Ask the owner to demonstrate the cover, filtration system and access controls.",
  ],
  [
    "Sharing a living space",
    9,
    "Discuss which rooms need privacy and which activities can share space.",
    "Walk through a weekday together. Shared storage and two separate places to take a call can make a compact home work.",
  ],
];
