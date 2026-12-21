// Client quotes: only words the clients sent. Used by the homepage reviews
// section and the proof beside the homepage booking form.
// From the Hutong host's thank-you email: two of its sentences, in the host's words,
// no brackets. Never name that client.
export const HUTONG_REVIEW = 'Everyone loved the music and had a great time dancing! Definitely would recommend you to any of my friends looking for a DJ and violin entertainment!';

// The Met, December 16 2026. The client's feedback as the booking agency passed
// it on by email to Julie, with names and "you" written out so it reads on its
// own; never put DJ DX in brackets. Do not present it as a direct client quote,
// and do not name the agency or its staff.
export const MET_REVIEW = 'The client absolutely loved Julie and DJ DX! He said they were the perfect fit for The Met and made a point of mentioning how lovely they both were and how sharp they looked.';

export const QUOTES = [
  { text: MET_REVIEW, name: 'Client feedback', org: 'Holiday party at The Met', event: 'Passed on by the booking agency, December 2026' },
  { text: 'The music selection was well suited for the event, you read the crowd perfectly, and everyone had a great time.', name: 'Senior Office Manager', org: 'LS Power', event: 'In-office reception, Midtown Manhattan' },
  { text: "Your performance set the tone for our event, and the addition of the violin amplified our guests' experience and made the evening memorable.", name: 'Anna Naraine', org: 'NautaDutilh New York P.C.', event: 'Rooftop reception with live violin, 620 Loft & Garden' },
  { text: "The music was just perfect and the vibe was great. I love the uniqueness of keyboard and violin together with DJing. I don't think there are a lot of DJs who come with this built into the duo.", name: 'Sue Krebs', org: 'NautaDutilh New York P.C.', event: 'Rooftop reception with live violin, 620 Loft & Garden' },
  { text: HUTONG_REVIEW, name: 'Event host', org: 'Private event at Hutong NYC', event: 'DJ and live violin, November 21, 2026' },
];
