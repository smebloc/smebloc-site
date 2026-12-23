/* SMEbloc previews: small animated concept mockups (artboard 560 x 440) that play on their own,
   can be paused and scrubbed, and always use sample data. */
(function () {
  'use strict';
  var S = window.SM, doc = document;
  var clamp = S.clamp, lerp = S.lerp, sm = S.sm, seg = S.seg, eio = S.eio, fmt = S.fmt;
  var E = S.E, T = S.T, svgBox = S.svgBox, sv = S.sv, plen = S.plen, drawPath = S.drawPath, dotAt = S.dotAt, setTxt = S.setTxt;
  var PAL = S.PAL, INK = S.C.INK, ONINK = S.C.ONINK, SURF = S.C.SURF, LINE = S.C.LINE, LINE2 = S.C.LINE2, DIM = S.C.DIM, PEN = S.C.PEN;

  /* ================= Services concept previews ================= */

  /* On the shop floor: a flow built around your own steps, then one more step is added */
  function bFloor(ab) {
    var names = ['Job card', 'Cutting', 'Packing', 'Dispatch', 'Inspection'], cols = [PAL.y, PAL.p, PAL.b, PAL.w, PAL.g];
    var t1 = T(ab, 'Your steps. In your order.', 0, 36, 26, 650, ONINK);
    var t2 = T(ab, 'Add a step. The software follows.', 0, 36, 26, 650, ONINK);
    T(ab, 'Example: a job moving through the shop floor', 0, 80, 16, 500, DIM);
    var line = E(ab, '', 'left:0;top:221px;width:560px;height:3px;background:' + LINE2 + ';transform-origin:0 50%;transform:scaleX(0)');
    var blocks = names.map(function (nm, i) {
      var b = E(ab, '', 'top:184px;width:104px;height:76px;background:' + cols[i] + ';border-radius:6px;padding:10px 8px;color:' + INK + ';font-weight:650;font-size:15px;line-height:1.1;opacity:0', nm);
      E(b, '', 'left:8px;right:8px;bottom:10px;height:3px;border-radius:2px;background:rgba(15,19,39,.25)');
      E(b, '', 'left:8px;right:28px;bottom:18px;height:3px;border-radius:2px;background:rgba(15,19,39,.25)');
      return b;
    });
    var xA = [0, 152, 304, 456], xB = [0, 114, 228, 342, 456], map = [0, 1, 3, 4];
    T(ab, 'Each block is a step your team already takes.', 0, 330, 16, 500, DIM);
    return function (q) {
      line.style.transform = 'scaleX(' + eio(seg(q, 0, .45)).toFixed(3) + ')';
      var k = sm(.62, .86, q);
      for (var i = 0; i < 4; i++) {
        var a = sm(.05 + i * .1, .19 + i * .1, q);
        blocks[i].style.left = lerp(xA[i], xB[map[i]], k) + 'px';
        blocks[i].style.opacity = a.toFixed(3);
        blocks[i].style.transform = 'translateY(' + ((1 - a) * 14).toFixed(1) + 'px)';
      }
      var a5 = sm(.66, .82, q);
      blocks[4].style.left = xB[2] + 'px';
      blocks[4].style.opacity = a5.toFixed(3);
      blocks[4].style.transform = 'translateY(' + (-(1 - a5) * 50).toFixed(1) + 'px)';
      t1.style.opacity = (1 - sm(.58, .68, q)).toFixed(3);
      t2.style.opacity = sm(.62, .72, q).toFixed(3);
    };
  }

  /* Across the business: the same entry written three times becomes written once */
  function bBusiness(ab) {
    var svg = svgBox(ab), ys = [40, 172, 304], ends = [88, 220, 352];
    var paths = ends.map(function (ey) { return sv(svg, 'path', { d: 'M150 220 C 240 220, 240 ' + ey + ', 330 ' + ey, fill: 'none', stroke: LINE2, 'stroke-width': 2 }); });
    var dots = ends.map(function () { return sv(svg, 'circle', { r: 6, fill: PAL.y, opacity: 0, cx: 150, cy: 220 }); });
    var labels = ['Job register', 'Stock register', 'Dispatch book'], labEls = [];
    var cards = labels.map(function (lb, i) {
      var c = E(ab, '', 'left:0;top:' + ys[i] + 'px;width:150px;height:96px;border-radius:5px;background:' + PAL.w + ';box-shadow:0 8px 18px -8px rgba(0,0,0,.5)');
      labEls.push(T(c, lb, 12, 10, 13, 650, 'rgba(15,19,39,.6)'));
      T(c, 'JC-1042', 12, 40, 27, 600, PEN, 'font-family:var(--hand)');
      return c;
    });
    var cap1 = T(ab, 'Today: the same entry, written three times.', 0, 2, 18, 650, ONINK);
    var cap2 = T(ab, 'With SMEbloc: written once. The rest follows.', 0, 2, 18, 650, ONINK);
    var note = T(ab, 'Typed again: 0 times', 0, 284, 17, 650, PAL.g);
    var outs = ys.map(function (y) { return E(ab, '', 'left:330px;top:' + y + 'px;width:230px;height:96px;border-radius:8px;background:' + SURF + ';border:1px solid ' + LINE); });
    T(outs[0], 'Dispatch note', 14, 10, 14, 500, DIM); T(outs[1], 'Raw material, kg', 14, 10, 14, 500, DIM); T(outs[2], 'Report', 14, 10, 14, 500, DIM);
    var il = [0, 1].map(function (k) { return E(outs[0], '', 'left:14px;top:' + (36 + k * 14) + 'px;height:6px;border-radius:3px;background:rgba(236,238,230,.3);width:0'); });
    var tot = T(outs[0], 'DN-2088', 14, 58, 24, 700, ONINK);
    var stn = T(outs[1], '1,240', 14, 40, 36, 700, ONINK);
    var rb = [0, 1, 2, 3, 4].map(function (i) { return E(outs[2], '', 'left:' + (16 + i * 30) + 'px;bottom:12px;width:20px;height:0;background:' + (i === 4 ? PAL.g : 'rgba(236,238,230,.35)') + ';border-radius:3px 3px 0 0'); });
    var rh = [22, 32, 26, 40, 54];
    return function (q) {
      var m = eio(seg(q, .08, .3));
      cards[0].style.top = lerp(40, 172, m) + 'px'; cards[2].style.top = lerp(304, 172, m) + 'px';
      var gh = 1 - sm(.22, .3, q);
      cards[0].style.opacity = gh.toFixed(3); cards[2].style.opacity = gh.toFixed(3);
      setTxt(labEls[1], q > .3 ? 'Entered once' : 'Stock register');
      cap1.style.opacity = (1 - sm(.18, .3, q)).toFixed(3); cap2.style.opacity = sm(.28, .4, q).toFixed(3);
      note.style.opacity = sm(.5, .62, q).toFixed(3);
      for (var i = 0; i < 3; i++) {
        drawPath(paths[i], seg(q, .3 + i * .04, .5 + i * .04));
        var f = seg(q, .42 + i * .04, .62 + i * .04);
        dotAt(dots[i], paths[i], f, f > 0 && f < 1);
        outs[i].style.opacity = lerp(.5, 1, sm(.48 + i * .05, .6 + i * .05, q)).toFixed(3);
      }
      var iv = sm(.55, .7, q);
      il[0].style.width = (150 * iv) + 'px'; il[1].style.width = (100 * iv) + 'px';
      tot.style.opacity = sm(.6, .75, q).toFixed(3);
      setTxt(stn, fmt(lerp(1240, 740, sm(.65, .88, q))));
      for (var j = 0; j < 5; j++) rb[j].style.height = (rh[j] * sm(.7 + j * .03, .88 + j * .02, q)).toFixed(1) + 'px';
    };
  }

  /* For your team and management: a phone entry fills in, the dashboard updates */
  function bTeam(ab) {
    var ph = E(ab, '', 'left:10px;top:30px;width:176px;height:380px;border-radius:28px;background:' + SURF + ';border:1px solid ' + LINE);
    T(ph, 'Log rejection', 20, 26, 19, 650, ONINK);
    var fl = [['Job card', 'JC-1040'], ['Defect', 'Burr'], ['Quantity', '3']], vals = [];
    fl.forEach(function (f, i) {
      var y = 76 + i * 74;
      T(ph, f[0], 20, y, 14, 500, DIM);
      E(ph, '', 'left:20px;top:' + (y + 24) + 'px;width:136px;height:38px;border-radius:6px;border:1px solid ' + LINE);
      vals.push(E(ph, '', 'left:28px;top:' + (y + 31) + 'px;height:24px;width:0;overflow:hidden;white-space:nowrap;font-size:18px;font-weight:600;color:' + ONINK + ';line-height:24px', f[1]));
    });
    var btn = E(ph, '', 'left:20px;top:318px;width:136px;height:44px;border-radius:8px;background:' + PAL.g + ';color:' + INK + ';font-weight:700;font-size:18px;text-align:center;line-height:44px', 'Save');
    var db = E(ab, '', 'left:250px;top:60px;width:300px;height:300px;border-radius:14px;background:' + SURF + ';border:1px solid ' + LINE);
    T(db, 'Today', 20, 16, 15, 500, DIM);
    T(db, 'Rejections', 20, 46, 17, 600, ONINK);
    var num = T(db, '17', 20, 66, 62, 700, ONINK, 'transform-origin:0 50%');
    var hs = [58, 82, 66, 94, 86, 74, 70], base = 272, bars = [];
    hs.forEach(function (h, i) { bars.push(E(db, '', 'left:' + (20 + i * 38) + 'px;top:' + (base - h) + 'px;width:26px;height:' + h + 'px;border-radius:4px 4px 0 0;background:rgba(236,238,230,.35)')); });
    E(db, '', 'left:14px;top:' + base + 'px;width:272px;height:1px;background:' + LINE2);
    E(ab, '', 'left:190px;top:219px;width:56px;height:2px;background:' + LINE);
    var dot = E(ab, '', 'left:186px;top:214px;width:12px;height:12px;border-radius:50%;background:' + PAL.y + ';opacity:0');
    var last = bars[6];
    return function (q) {
      for (var i = 0; i < 3; i++) vals[i].style.width = (124 * eio(seg(q, .05 + i * .1, .19 + i * .1))).toFixed(1) + 'px';
      var pr = sm(.42, .46, q) - sm(.46, .52, q);
      btn.style.transform = 'scale(' + (1 - .06 * pr).toFixed(3) + ')';
      setTxt(btn, q > .46 ? 'Saved' : 'Save');
      var f = seg(q, .5, .66);
      dot.style.left = (186 + 54 * f) + 'px'; dot.style.opacity = (f > 0 && f < 1) ? 1 : 0;
      var up = sm(.66, .84, q), h = lerp(70, 100, up);
      last.style.height = h + 'px'; last.style.top = (base - h) + 'px';
      last.style.background = up > .02 ? PAL.p : 'rgba(236,238,230,.35)';
      setTxt(num, q > .72 ? '20' : '17');
      num.style.transform = 'scale(' + (1 + .08 * (sm(.7, .74, q) - sm(.74, .82, q))).toFixed(3) + ')';
    };
  }

  /* Also available (IT consulting, workflow digitization): sort the slips by effort and payoff */
  function bPlan(ab) {
    var X0 = 60, Y0 = 10;
    var quads = [[0, 0, 'Move first'], [240, 0, 'Plan next'], [0, 190, 'When there is time'], [240, 190, 'Leave on paper']];
    var qb = quads.map(function (qd) {
      var b = E(ab, '', 'left:' + (X0 + qd[0]) + 'px;top:' + (Y0 + qd[1]) + 'px;width:240px;height:190px;border:1px solid ' + LINE);
      T(b, qd[2], 10, 8, 14, 600, DIM);
      return b;
    });
    T(ab, 'Effort to move', X0 + 190, Y0 + 386, 14, 500, DIM);
    E(ab, '', 'left:18px;top:120px;font-size:14px;font-weight:500;color:' + DIM + ';writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap', 'Payoff');
    var chips = [
      ['Job card', 76, 52, 0, PAL.y, [210, 170]], ['Rejection tally', 118, 102, 0, PAL.p, [300, 150]], ['Stock register', 76, 152, 0, PAL.b, [250, 215]],
      ['Dispatch note', 356, 62, 1, PAL.w, [330, 200]], ['Gate pass', 400, 122, 1, PAL.w, [190, 235]],
      ['Old files', 96, 262, 2, PAL.w, [280, 250]],
      ['Notice board', 376, 252, 3, PAL.w, [230, 125]], ['Visiting cards', 330, 312, 3, PAL.w, [320, 262]]
    ].map(function (c, i) {
      var e = E(ab, '', 'width:126px;height:34px;border-radius:5px;background:' + PAL.w + ';color:' + INK + ';font-weight:650;font-size:15px;line-height:34px;padding-left:10px;white-space:nowrap;box-shadow:0 6px 12px -6px rgba(0,0,0,.5);transition:background-color .4s', c[0]);
      return { e: e, tx: c[1], ty: c[2], quad: c[3], col: c[4], sx: c[5][0] - 63, sy: c[5][1] - 17, rot: (i % 2 ? 1 : -1) * (6 + i * 2) };
    });
    return function (q) {
      chips.forEach(function (c, i) {
        var m = eio(seg(q, .1 + i * .04, .5 + i * .04));
        c.e.style.left = lerp(c.sx, c.tx, m) + 'px'; c.e.style.top = lerp(c.sy, c.ty, m) + 'px';
        c.e.style.transform = 'rotate(' + lerp(c.rot, 0, m).toFixed(2) + 'deg)';
        if (c.quad === 0) c.e.style.backgroundColor = q > .72 ? c.col : PAL.w;
        var dim = sm(.72, .86, q);
        c.e.style.opacity = (c.quad === 3 ? lerp(1, .45, dim) : c.quad === 2 ? lerp(1, .75, dim) : 1).toFixed(3);
      });
      var hl = sm(.6, .75, q);
      qb[0].style.borderColor = hl > .5 ? '#93A5FF' : LINE;
      qb[0].style.borderWidth = hl > .5 ? '2px' : '1px';
      for (var i = 0; i < 4; i++) qb[i].style.opacity = lerp(.4, 1, sm(.3, .5, q)).toFixed(3);
    };
  }

  /* ================= Other industries (concept previews, unchanged from the approved version) ================= */
  /* Logistics: a vehicle runs a route, proof of delivery is captured at each stop */
  function bRoute(ab){
    var svg=svgBox(ab);
    var d='M50 350 C 130 350, 170 215, 270 185 S 440 95, 510 80';
    var back=sv(svg,'path',{d:d,fill:'none',stroke:LINE,'stroke-width':3,'stroke-dasharray':'3 8'});
    var path=sv(svg,'path',{d:d,fill:'none',stroke:PAL.p,'stroke-width':4,'stroke-linecap':'round'});
    var Lt=plen(path), p1=path.getPointAtLength(Lt*.5), p2=path.getPointAtLength(Lt);
    [[50,350,'Warehouse',-6,16],[p1.x,p1.y,'Customer 1',-20,-34],[p2.x,p2.y,'Customer 2',-84,22]].forEach(function(s){
      sv(svg,'circle',{cx:s[0],cy:s[1],r:9,fill:SURF,stroke:ONINK,'stroke-width':3});
      T(ab,s[2],s[0]+s[3],s[1]+s[4],15,600,ONINK);
    });
    var veh=E(ab,'','left:0;top:0;width:30px;height:20px;border-radius:4px;background:'+PAL.p+';box-shadow:0 0 0 3px '+SURF);
    var panel=E(ab,'','left:10px;top:30px;width:210px;height:120px;border-radius:10px;background:'+SURF+';border:1px solid '+LINE);
    T(panel,'Trip',14,10,14,500,DIM);
    T(panel,'Fuel',14,36,15,500,ONINK);
    E(panel,'','left:14px;top:60px;width:180px;height:10px;border-radius:5px;background:rgba(236,238,230,.2)');
    var fuel=E(panel,'','left:14px;top:60px;width:180px;height:10px;border-radius:5px;background:'+PAL.y);
    var dl=T(panel,'Delivered 0 of 2',14,84,17,650,ONINK);
    function pod(x,y){
      var c=E(ab,'','left:'+x+'px;top:'+y+'px;width:140px;height:60px;border-radius:8px;background:'+PAL.w+';color:'+INK+';opacity:0');
      T(c,'Proof of delivery',12,8,14,650,INK);
      var s=svgBox(c); s.setAttribute('width',140); s.setAttribute('height',60); s.setAttribute('viewBox','0 0 140 60');
      var sg=sv(s,'path',{d:'M14 46 C 24 26, 34 52, 44 36 S 62 26, 70 44 S 92 30, 118 40',fill:'none',stroke:PEN,'stroke-width':2.5,'stroke-linecap':'round'});
      return {c:c,sg:sg};
    }
    var pd1=pod(300,215), pd2=pod(400,150);
    return function(q){
      var g = q<.08?0 : q<.38?(q-.08)/.30*.5 : q<.5?.5 : q<.8?.5+(q-.5)/.30*.5 : 1;
      var pt=path.getPointAtLength(Lt*g);
      veh.style.left=(pt.x-15)+'px'; veh.style.top=(pt.y-10)+'px';
      drawPath(path,g);
      fuel.style.width=(180*(1-.36*g)).toFixed(1)+'px';
      var a1=sm(.38,.48,q), a2=sm(.8,.9,q);
      pd1.c.style.opacity=a1.toFixed(3); pd1.c.style.transform='translateY('+((1-a1)*10).toFixed(1)+'px)'; drawPath(pd1.sg,a1);
      pd2.c.style.opacity=a2.toFixed(3); pd2.c.style.transform='translateY('+((1-a2)*10).toFixed(1)+'px)'; drawPath(pd2.sg,a2);
      setTxt(dl,'Delivered '+(q>.82?2:(q>.42?1:0))+' of 2');
    };
  }

  /* Hotels and restaurants: room status flips, order tickets reach the kitchen */
  function bRooms(ab){
    var cols={o:PAL.b,r:PAL.g,c:PAL.y}, cells=[], i;
    var lg=[['o','Occupied'],['r','Ready'],['c','To clean']], lgT=[];
    lg.forEach(function(l,k){
      E(ab,'','left:'+(k*180)+'px;top:8px;width:14px;height:14px;border-radius:3px;background:'+cols[l[0]]);
      lgT.push(T(ab,l[1]+' 0',22+k*180,4,16,600,ONINK));
    });
    var cw=83,ch=54,gp=8, cc=0;
    for(i=0;i<24;i++){
      var st=i%3===0?'o':(i%3===1?'c':'r'), t=null, st2=null;
      if(st==='c'){t=.1+(cc++/8)*.5;st2='r';}
      else if(st==='r' && i%2===0){t=.62+((i%7)/7)*.2;st2='o';}
      var e=E(ab,'','left:'+((i%6)*(cw+gp))+'px;top:'+(40+Math.floor(i/6)*(ch+gp))+'px;width:'+cw+'px;height:'+ch+'px;border-radius:6px;background:'+cols[st]+';color:'+INK+';font-weight:650;font-size:19px;padding:8px 10px;transition:background-color .3s',String(101+Math.floor(i/6)*100+(i%6)));
      cells.push({e:e,st:st,t:t,st2:st2,cur:st});
    }
    T(ab,'Kitchen',0,326,15,500,DIM);
    var lane=E(ab,'','left:0;top:348px;width:560px;height:80px;border-radius:10px;background:'+SURF+';border:1px solid '+LINE+';overflow:hidden;box-sizing:border-box');
    var tk=[['Table 4','2 items'],['Table 7','3 items'],['Room 204','1 item']].map(function(t,k){
      var e=E(lane,'','top:13px;width:120px;height:52px;border-radius:5px;background:'+PAL.w+';color:'+INK+';padding:6px 10px;opacity:0');
      T(e,t[0],10,6,16,700,INK); T(e,t[1],10,28,14,500,'rgba(15,19,39,.7)');
      return e;
    });
    var bill=E(lane,'','left:409px;top:13px;width:130px;height:52px;border-radius:5px;background:'+PAL.g+';color:'+INK+';font-weight:700;font-size:17px;line-height:52px;text-align:center;opacity:0','Bill ready');
    var tx=[16,146,276], win=[[.3,.42],[.5,.62],[.7,.82]];
    return function(q){
      var cnt={o:0,r:0,c:0};
      cells.forEach(function(c){
        var s=(c.t!==null&&q>=c.t)?c.st2:c.st; cnt[s]++;
        if(c.cur!==s){c.cur=s;c.e.style.backgroundColor=cols[s];}
      });
      lg.forEach(function(l,k){setTxt(lgT[k],l[1]+' '+cnt[l[0]]);});
      for(var k=0;k<3;k++){
        var a=eio(seg(q,win[k][0],win[k][1]));
        tk[k].style.left=lerp(570,tx[k],a)+'px'; tk[k].style.opacity=(a>0?1:0);
      }
      bill.style.opacity=sm(.86,.96,q).toFixed(3);
    };
  }

  /* Laundry: garment tags move across four lanes, dues fall */
  function bLaundry(ab){
    var lanes=['Picked up','Washing','Ready','Delivered'], laneCol=[PAL.w,PAL.b,PAL.y,PAL.g];
    lanes.forEach(function(n,j){
      var l=E(ab,'','left:'+(8+j*138)+'px;top:0;width:126px;height:410px;border-radius:10px;background:'+SURF+';border:1px solid '+LINE);
      T(l,n,12,10,15,600,DIM);
    });
    var tg=[3,3,2,2,1,0].map(function(target,i){
      var e=E(ab,'','top:'+(44+i*56)+'px;width:106px;height:46px;border-radius:6px;background:'+PAL.w+';color:'+INK+';padding:5px 10px;transition:background-color .3s',null);
      T(e,'#'+(118+i),10,4,17,700,INK); T(e,(2+i%3)+' items',10,25,13,500,'rgba(15,19,39,.7)');
      return {e:e,target:target,s:.04+i*.07,cur:-1};
    });
    T(ab,'Dues pending',8,418,15,500,DIM);
    var dues=T(ab,'₹ 1,240',400,410,24,700,ONINK);
    return function(q){
      var delivered=0;
      tg.forEach(function(t,i){
        var f, op=1;
        if(t.target===0){ f=0; op=sm(.72,.84,q); }
        else f=t.target*eio(seg(q,t.s,t.s+.18*t.target+.06));
        t.e.style.left=(18+f*138)+'px'; t.e.style.opacity=op.toFixed(3);
        var lane=Math.round(f);
        if(t.cur!==lane){t.cur=lane;t.e.style.backgroundColor=laneCol[lane];}
        if(f>2.9) delivered++;
      });
      setTxt(dues,'₹ '+fmt(lerp(1240,760,sm(.4,.8,q))));
    };
  }

  /* Salons: appointments fill the calendar, commission adds up, stock warns */
  function bSalon(ab){
    var gx=58, cw=154, gapx=8, y0=40, rh=52;
    ['Stylist 1','Stylist 2','Stylist 3'].forEach(function(n,j){T(ab,n,gx+j*(cw+gapx)+6,8,15,600,DIM);});
    ['10','11','12','1','2','3'].forEach(function(h,r){
      T(ab,h,10,y0+r*rh+4,14,500,DIM);
      E(ab,'','left:50px;top:'+(y0+r*rh)+'px;width:510px;height:1px;background:'+LINE);
    });
    var ap=[[0,0,1,'Haircut',PAL.y],[0,2,2,'Colour',PAL.p],[1,1,1,'Facial',PAL.b],[1,3,2,'Bridal trial',PAL.w],[2,0,2,'Spa',PAL.g],[2,3,1,'Threading',PAL.y]].map(function(a,k){
      var e=E(ab,'','left:'+(gx+a[0]*(cw+gapx))+'px;top:'+(y0+a[1]*rh+3)+'px;width:'+cw+'px;height:'+(a[2]*rh-6)+'px;border-radius:6px;background:'+a[4]+';color:'+INK+';font-weight:650;font-size:17px;padding:8px 12px;transform-origin:50% 0;opacity:0',a[3]);
      return {e:e,s:.08+k*.1};
    });
    T(ab,'Staff commission today',10,372,15,500,DIM);
    var com=T(ab,'₹ 0',10,392,38,700,ONINK);
    var low=E(ab,'','left:300px;top:392px;height:36px;border-radius:6px;background:'+PAL.p+';color:'+INK+';font-weight:650;font-size:16px;line-height:36px;padding:0 14px;opacity:0','Low stock: shampoo');
    return function(q){
      ap.forEach(function(a){
        var t=eio(seg(q,a.s,a.s+.14));
        a.e.style.opacity=t.toFixed(3);
        a.e.style.transform='scaleY('+lerp(.2,1,t).toFixed(3)+')';
      });
      setTxt(com,'₹ '+fmt(1150*sm(.15,.8,q)));
      low.style.opacity=sm(.86,.96,q).toFixed(3);
    };
  }


  /* ================= Preview player ================= */
  var ICONS = '<svg class="ic-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg><svg class="ic-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>';

  function Preview(host, builder, opts) {
    var self = this;
    this.host = host; this.name = host.getAttribute('data-name') || opts.name || 'preview';
    this.dur = opts.dur || 8000; this.hold = opts.hold || 2400;
    host.innerHTML = '<div class="pv-fit" role="img" aria-label="' + S.esc(opts.label) + '"><div class="ab"></div></div>' +
      '<div class="pv-bar"><button class="pv-play" type="button" data-state="playing" aria-label="Pause preview">' + ICONS + '</button>' +
      '<input class="pv-range" type="range" min="0" max="1000" value="0" aria-label="Move through the preview">' +
      '<span class="pv-note">Concept preview with sample data</span></div>';
    this.fit = host.querySelector('.pv-fit');
    this.ab = host.querySelector('.ab');
    this.btn = host.querySelector('.pv-play');
    this.range = host.querySelector('.pv-range');
    this.update = builder(this.ab);
    this.playing = !S.reduce;
    this.vis = !('IntersectionObserver' in window);
    this.t = S.reduce ? this.dur : 0;
    this.q = S.reduce ? 1 : 0;
    this.sc = 0;
    this.draw();
    this.setBtn();

    this.btn.addEventListener('click', function () {
      self.playing = !self.playing;
      if (self.playing && self.q >= 1) self.t = 0;
      self.setBtn(); self.sync();
      S.trackOnce('pv-' + self.name + '-play', 'demo_interaction', { demo: self.name, action: self.playing ? 'play' : 'pause' });
    });
    this.range.addEventListener('input', function () {
      self.playing = false; self.setBtn();
      self.q = clamp(self.range.value / 1000);
      self.t = self.q * self.dur;
      self.draw(true);
      S.trackOnce('pv-' + self.name + '-scrub', 'demo_interaction', { demo: self.name, action: 'scrub' });
    });
    if ('ResizeObserver' in window) new ResizeObserver(function () { self.resize(); }).observe(this.fit);
    else addEventListener('resize', function () { self.resize(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { self.vis = es[0].isIntersecting; self.sync(); }, { rootMargin: '60px' }).observe(host);
    }
    this.resize();
  }
  Preview.prototype.resize = function () {
    var w = this.fit.clientWidth;
    if (!w) return;
    this.sc = w / 560;
    this.ab.style.transform = 'scale(' + this.sc.toFixed(4) + ')';
  };
  Preview.prototype.draw = function (skipRange) {
    this.update(this.q);
    if (!skipRange) this.range.value = Math.round(this.q * 1000);
  };
  Preview.prototype.setBtn = function () {
    this.btn.setAttribute('data-state', this.playing ? 'playing' : 'paused');
    this.btn.setAttribute('aria-label', this.playing ? 'Pause preview' : 'Play preview');
  };
  Preview.prototype.sync = function () { if (this.playing && this.vis) S.loop.add(this); };
  Preview.prototype.step = function (ts, dt) {
    if (!this.playing || !this.vis || !this.host.offsetParent) return false;
    this.t += dt;
    if (this.t >= this.dur + this.hold) this.t = 0;
    this.q = clamp(this.t / this.dur);
    this.draw();
    return true;
  };

  var LABELS = {
    floor: 'Animated concept preview: job card, cutting, packing and dispatch steps appear in order, then an inspection step is added and the flow follows.',
    business: 'Animated concept preview: a job entered once reaches the dispatch note, the stock count and a report without being typed again.',
    team: 'Animated concept preview: a rejection is saved on a phone form and the dashboard count goes from 17 to 20.',
    plan: 'Animated concept preview: paper records are sorted by effort and payoff to decide what to digitize first.',
    logistics: 'Animated concept preview: a vehicle follows a route, captures proof of delivery at each stop and its fuel bar drops.',
    hotels: 'Animated concept preview: room status tiles change and order tickets reach the kitchen.',
    laundry: 'Animated concept preview: garment tags move from picked up to delivered while pending dues fall.',
    salons: 'Animated concept preview: appointments fill a three-stylist calendar and staff commission adds up.'
  };
  var BUILD = { floor: bFloor, business: bBusiness, team: bTeam, plan: bPlan, logistics: bRoute, hotels: bRooms, laundry: bLaundry, salons: bSalon };

  var previews = {};
  Array.prototype.forEach.call(doc.querySelectorAll('.pv[data-pv]'), function (host) {
    var key = host.getAttribute('data-pv');
    if (BUILD[key]) previews[key] = new Preview(host, BUILD[key], { label: LABELS[key] });
  });

  /* ---------- Services: the preview follows the group you are reading ---------- */
  var groups = Array.prototype.slice.call(doc.querySelectorAll('.grp[data-pv]'));
  function activate(key) {
    Array.prototype.forEach.call(doc.querySelectorAll('#svc-vis .pv'), function (h) { h.classList.toggle('on', h.getAttribute('data-pv') === key); });
    groups.forEach(function (g) { g.classList.toggle('on', g.getAttribute('data-pv') === key); });
  }
  if (groups.length) {
    activate(groups[0].getAttribute('data-pv'));
    if ('IntersectionObserver' in window) {
      var gio = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.__in = e.isIntersecting; });
        var best = null, bd = 1e9, mid = innerHeight * .45;
        groups.forEach(function (g) {
          if (!g.__in) return;
          var r = g.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - mid);
          if (d < bd) { bd = d; best = g; }
        });
        if (best) activate(best.getAttribute('data-pv'));
      }, { rootMargin: '-25% 0px -40% 0px' });
      groups.forEach(function (g) { gio.observe(g); });
    }
    groups.forEach(function (g) {
      g.addEventListener('click', function () { activate(g.getAttribute('data-pv')); });
      g.addEventListener('focusin', function () { activate(g.getAttribute('data-pv')); });
    });
  }

  /* ---------- Other industries: tabs ---------- */
  var indTabs = doc.getElementById('ind-tabs');
  if (indTabs) {
    SM.tabs(indTabs, function (i, panel, tab) {
      S.track('demo_interaction', { demo: 'industries', action: 'tab', label: tab.textContent.trim() });
    });
  }
  S.previews = previews;
})();
