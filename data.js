/* Render 13 — portfolio data.
   yt: YouTube video id for the full film (plays in full quality). Leave '' to play the local file instead. */
window.R13_DATA = {
  showreel: '68Ex6_7wFfI',

  // Home page: hero showcase + selected work
  featured: [
    {id:'stingray', t:'Corvette Stingray', c:'Automotive film', s:'w8 h4', yt:''},
    {id:'mustang',  t:'Mustang', c:'Automotive, vertical', s:'w4 h4', mob:'tall', yt:''},
    {id:'trailer',  t:'Dark Fantasy', c:'Cinematic trailer', s:'w6 h3', yt:''},
    {id:'runway',   t:'Gold Runway', c:'Cloth simulation', s:'w6 h3', yt:''},
    {id:'portal',   t:'Breach', c:'Character and VFX', s:'w4 h2', yt:''},
    {id:'gulal',    t:'Festival of Colours', c:'Crowd simulation', s:'w4 h2', yt:''},
    {id:'risk',     t:'Risk', c:'Character performance', s:'w4 h2', yt:''},
    {id:'feature',  t:'Feature film composite', c:'VFX in live action', s:'w12 h3', yt:''},
  ],
  showcase: ['stingray','trailer','portal','runway','gulal','risk','mustang'],

  breakdowns: [
    {id:'bd-character', t:'Character, blockout to final', c:'Breakdown', s:'w6 h3', yt:''},
    {id:'bd-storyboard',t:'Storyboard to final', c:'Breakdown', s:'w6 h3', yt:''},
    {id:'bd-cloth',     t:'Cloth, viewport to final', c:'Breakdown', s:'w12 h3', yt:''},
  ],

  // Work page: extra films hosted only on YouTube. {yt:'VIDEOID', t:'Title', c:'Category', f:'auto|char|vfx|story'}
  library: [
  ],
};
