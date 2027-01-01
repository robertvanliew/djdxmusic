/* Songs on /music that can be bought: their master is in the store's R2 bucket.
   scripts/gen-store-files.mjs adds them to the checkout and delivery functions.
   A song on /music shows a Buy button only if its preview is listed here.

   r2FileName: small differences (double spaces, dash or quote style) are fine,
   the functions find the real file. A name ending in * means "starts with".
   Only list a song once DJ DX has the right to sell it. */
export interface StoreRelease { id: number; title: string; preview: string; r2FileName: string }

export const RELEASE_STORE: StoreRelease[] = [
  // Made From Scratch
  { id: 301, title: "So Simple (Made From Scratch)", preview: "/previews/mfs-so-simple.mp3", r2FileName: "Made From Scratch MP3's/DJ DX - So Simple.mp3" },
  { id: 302, title: "Ninja of Rap (Made From Scratch)", preview: "/previews/mfs-ninja-of-rap.mp3", r2FileName: "Made From Scratch MP3's/DJ DX (feat. DJ Madden) - Ninja of Rap.mp3" },
  { id: 303, title: "You Don't Stop (Made From Scratch)", preview: "/previews/mfs-you-dont-stop.mp3", r2FileName: "Made From Scratch MP3's/DJ DX (feat. DJ Madden) - You Dont Stop.mp3" },
  { id: 304, title: "Tape Pop (Made From Scratch)", preview: "/previews/mfs-tape-pop.mp3", r2FileName: "Made From Scratch MP3's/DJ DX (feat. DJ Madden) Beast Mode Billy - Tape Pop.mp3" },
  { id: 305, title: "Don't Worry (Made From Scratch)", preview: "/previews/mfs-dont-worry.mp3", r2FileName: "Made From Scratch MP3's/DJ DX (feat. DJ Madden) - Don't Worry.mp3" },
  { id: 306, title: "Bond (Made From Scratch)", preview: "/previews/mfs-bond.mp3", r2FileName: "Made From Scratch MP3's/DJ DX (feat. DJ Madden) - Bond.mp3" },
  { id: 307, title: "Shining Stars (Made From Scratch)", preview: "/previews/mfs-shining-stars.mp3", r2FileName: "Made From Scratch MP3's/DJ DX (feat. DJ Madden) - Shining Stars.mp3" },
  { id: 308, title: "Twerk It (Made From Scratch)", preview: "/previews/mfs-twerk-it.mp3", r2FileName: "Made From Scratch MP3's/DJ DX (feat. DJ Madden) - Twerk It.mp3" },
  { id: 309, title: "Riots (Made From Scratch)", preview: "/previews/mfs-riots.mp3", r2FileName: "Made From Scratch MP3's/DJ DX - Riots.mp3" },
  // Singles
  { id: 321, title: "Blessings", preview: "/previews/single-blessings.mp3", r2FileName: "Singles/DJ DX - Blessings.mp3" },
  { id: 322, title: "Stop Playing", preview: "/previews/single-dj-madden--stop-playing.mp3", r2FileName: "Singles/DJ DX feat.(DJ Madden) - Stop Playing.wav" },
  { id: 323, title: "Chick", preview: "/previews/single-chick.mp3", r2FileName: "Singles/DJ DX - CHICK.mp3" },
  { id: 324, title: "Run Bro", preview: "/previews/single-nadia-gold--run-bro.mp3", r2FileName: "Singles/DJ DX (feat. Nadia Gold) - Run Bro (Prod. Dirty Fingaz).wav" },
  { id: 325, title: "I Will", preview: "/previews/single-i-will.mp3", r2FileName: "Singles/DJ DX - I Will.flac" },
  { id: 326, title: "Keeps Me Going", preview: "/previews/single-dj-dx-feat.-pooh-bear-dj-madden--keep-me-going.mp3", r2FileName: "Singles/DJ DX feat. Pooh Bear (DJ Madden) - Keep me going.wav" },
  { id: 327, title: "1000 Reasons", preview: "/previews/single-1000-reasons-feat.-dj-madden.mp3", r2FileName: "Singles/DJ DX - 1000 Reasons (feat. DJ Madden).flac" },
  { id: 328, title: "Get Up", preview: "/previews/ss-get-up.mp3", r2FileName: "Singles/Soul Shades,Julie Schatz,DJ DX - Get Up (Wave).wav" },
  // Vault, with DJ Madden
  { id: 341, title: "Crime Side", preview: "/previews/single-dj-madden--crime-side.mp3", r2FileName: "Singles/DJ DX feat.(DJ Madden) - Crime Side.wav" },
  { id: 342, title: "How Deep Is Our Bond", preview: "/previews/single-dj-madden--how-deep-is-our-bond.mp3", r2FileName: "Singles/DJ DX feat.(DJ Madden) - How Deep Is Our Bond.mp3" },
  { id: 343, title: "March It Out", preview: "/previews/single-dj-madden--march-it-out.mp3", r2FileName: "Singles/DJ DX feat.(DJ Madden) - March It Out.wav" },
  { id: 344, title: "Radio Shook", preview: "/previews/single-dj-madden--radio-shook.mp3", r2FileName: "Singles/DJ DX feat.(DJ Madden) - Radio Shook*" },
  { id: 345, title: "This Is Hip-Hop", preview: "/previews/single-dj-madden--this-is-hip-hop.mp3", r2FileName: "Singles/DJ DX feat.(DJ Madden) - This Is Hip-Hop*" },
  { id: 346, title: "When I Rhyme", preview: "/previews/single-dj-madden--when-i-rhyme.mp3", r2FileName: "Singles/DJ DX feat.(DJ Madden) - When I Rhyme*" },
  // Vault, other collaborations and remixes (approved by DJ DX)
  { id: 347, title: "Hello", preview: "/previews/single-adele-feat.-dj-dx--hello.mp3", r2FileName: "Singles/Adele (feat. DJ DX) - Hello.wav" },
  { id: 348, title: "My Baby", preview: "/previews/single-el-dabarge--my-baby.mp3", r2FileName: "Singles/DJ DX (feat. El Dabarge) - My Baby.wav" },
  { id: 349, title: "Make It a Better Day", preview: "/previews/single-2-pac--make-it-a-better-day.mp3", r2FileName: "Singles/DJ DX feat.(2 Pac) - Make It a better day.wav" },
  { id: 350, title: "Two of Us", preview: "/previews/single-bill-withers--two-of-us.mp3", r2FileName: "Singles/DJ DX feat.(Bill Withers) - Two of Us (Prod.by) CasioMusik.mp3" },
  { id: 351, title: "I'm Outstanding", preview: "/previews/single-catamounts--im-outstanding.mp3", r2FileName: "Singles/DJ DX feat.(Catamounts) - I'm Outstanding.wav" },
  { id: 352, title: "Dark Paradise", preview: "/previews/single-lana-del-rey--dark-paradise.mp3", r2FileName: "Singles/DJ DX feat.(Lana Del Rey) - Dark Paradise (Prod.by) Y.L.mp3" },
  { id: 353, title: "Lonely Girl", preview: "/previews/single-the-weeknd--lonely-girl.mp3", r2FileName: "Singles/DJ DX feat.(The Weeknd) - Lonely Girl (Prod.by) Blunt Beat.mp3" },
  { id: 354, title: "Harmonia", preview: "/previews/single-funkerman_feat.dj_dx_-_harmonia.mp3", r2FileName: "Singles/Funkerman_feat.(DJ_DX)_-_Harmonia.mp3" },
  { id: 355, title: "Help Me Stand", preview: "/previews/single-deniz-reno--help-me-stand.mp3", r2FileName: "Singles/DJ DX feat.(Deniz Reno) - Help Me Stand.wav" },
  { id: 356, title: "Boys", preview: "/previews/single-kempel-feat.-dj-dx-dj-madden---boys.mp3", r2FileName: "Singles/KEMPEL (feat. DJ DX) DJ Madden - Boys.wav" },
];
