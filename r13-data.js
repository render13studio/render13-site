/* Render 13 portfolio data.
   id: file prefix (id.jpg, id-loop.mp4). full: which full film plays (defaults to id).
   yt: YouTube id for the full film; when set, it plays from YouTube in full quality. */
window.R13_DATA = {
  showreel: '68Ex6_7wFfI',

  home: [
    {id:'stingray', t:'Corvette Stingray', c:'Automotive film', s:'w8 h4', yt:'iq91VE3-Tp0'},
    {id:'mustang',  t:'Mustang', c:'Automotive, vertical', s:'w4 h4', mob:'tall', yt:''},
    {id:'duel',     t:'The Duel', c:'Dark Fantasy trailer', s:'w6 h3', full:'trailer', yt:''},
    {id:'storm',    t:'The Storm', c:'Dark Fantasy trailer', s:'w6 h3', full:'trailer', yt:''},
    {id:'portal',   t:'Breach', c:'Character and VFX', s:'w4 h2', yt:''},
    {id:'runway',   t:'Gold Runway', c:'Cloth simulation', s:'w4 h2', yt:'phw2ErlRY4E'},
    {id:'risk',     t:'Risk', c:'Character performance', s:'w4 h2', yt:''},
    {id:'feature',  t:'Feature film composite', c:'VFX in live action', s:'w12 h3', yt:''},
  ],
  hero: ['stingray','duel','portal','storm','runway','risk'],

  work: [
    {id:'stingray', t:'Corvette Stingray', c:'Automotive film', s:'w8 h4', f:'auto', yt:'iq91VE3-Tp0'},
    {id:'mustang',  t:'Mustang', c:'Automotive, vertical', s:'w4 h4', mob:'tall', f:'auto', yt:''},
    {id:'duel',     t:'The Duel', c:'Dark Fantasy trailer', s:'w6 h3', full:'trailer', f:'char story', yt:''},
    {id:'storm',    t:'The Storm', c:'Dark Fantasy trailer', s:'w6 h3', full:'trailer', f:'char story vfx', yt:''},
    {id:'trailer',  t:'The Halo', c:'Dark Fantasy trailer', s:'w4 h2', f:'char story', yt:''},
    {id:'portal',   t:'Breach', c:'Character and VFX', s:'w4 h2', f:'char vfx', yt:''},
    {id:'risk',     t:'Risk', c:'Character performance', s:'w4 h2', f:'char', yt:''},
    {id:'runway',   t:'Gold Runway', c:'Cloth simulation', s:'w6 h3', f:'vfx', yt:'phw2ErlRY4E'},
    {id:'gulal',    t:'Festival of Colours', c:'Crowd simulation', s:'w6 h3', f:'vfx', yt:''},
    {id:'feature',  t:'Feature film composite', c:'VFX in live action', s:'w12 h3', f:'vfx', yt:''},
  ],

  breakdowns: [
    {id:'bd-character', t:'Character, blockout to final', c:'Breakdown', s:'w6 h3', yt:''},
    {id:'bd-storyboard',t:'Storyboard to final', c:'Breakdown', s:'w6 h3', yt:''},
    {id:'bd-cloth',     t:'Cloth, viewport to final', c:'Breakdown', s:'w12 h3', yt:''},
  ],

  // Extra films that live only on YouTube: {yt:'VIDEOID', t:'Title', c:'Category', f:'auto|char|vfx|story'}
  library: [
    {yt:'LFGQ4UuS6pM', t:'Skincare product film', c:'Product animation', f:'auto'},
    {yt:'HfzNWandVzQ', t:'Orange Juice', c:'Product animation', f:'auto'},
    {yt:'XsvUpHjyXBM', t:'Environment', c:'3D environment', f:'vfx'},
  ],
};
