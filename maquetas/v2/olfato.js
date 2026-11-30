// Fragans — bloques olfativos al estilo Fragrantica: acordes principales, pirámide de notas y cuándo usarlo.
// shortcut: la pirámide y los acordes salen de clasificar las 3 notas de cada ficha por tipo de ingrediente; cuando haya datos reales de pirámide (Fragrantica/Parfumo) se sustituye notes().
(function(){
const E=window.E,R=E.R,esc=E.esc;
// tipo de cada nota: [categoría, color]
const CAT={
 citrus:['Cítrico','#f2e35b','top'],fruit:['Afrutado','#f08a5d','top'],aromatic:['Aromático','#2f7562','top'],marine:['Marino','#4aa3df','top'],green:['Verde','#6bbf59','top'],
 spice:['Especiado','#c0392b','heart'],floral:['Floral','#f19cbb','heart'],white:['Floral blanco','#efe3c8','heart'],powder:['Atalcado','#c9bdb5','heart'],alcohol:['Alcohólico','#a8323e','heart'],
 wood:['Amaderado','#8b5a2b','base'],earthy:['Terroso','#6d7b4b','base'],resin:['Ámbar','#9a5214','base'],smoky:['Ahumado','#6c6c6c','base'],vanilla:['Avainillado','#f6efb0','base'],
 sweet:['Dulce','#c8323d','base'],gourmand:['Caramelo','#a8743a','base'],musk:['Almizclado','#e6dbe6','base'],leather:['Cuero','#6b3e26','base'],tobacco:['Tabaco','#8c6a3c','base'],oud:['Oud','#5a3b2e','base']};
const N={};const put=(c,l)=>l.split(',').forEach(n=>N[n.trim()]=c);
put('citrus','bergamota,pomelo,limón,mandarina,naranja,neroli,naranja sanguina,mandarina verde,limón confitado,yuzu,mandarina sanguina,verbena');
put('fruit','manzana,piña,melocotón,pera,fresa,melón,casis,frambuesa,granada,ciruela,pitahaya,cereza,grosella roja,membrillo,higuera,mango,frutas,manzana verde,lichi,ruibarbo,dátil,tropical');
put('aromatic','lavanda,salvia,menta,romero,enebro,laurel,orégano');put('green','té,té verde,bambú,pino');put('marine','notas marinas,sal marina,algas');
put('spice','canela,cardamomo,jengibre,pimienta,azafrán,nuez moscada,pimienta rosa,pimienta negra,clavo,anís estrellado,regaliz');
put('floral','rosa,violeta,peonía,orquídea,loto,lirio,madreselva,osmanthus,amapola,orquídea negra,narciso,lirio del valle,rosa turca');
put('white','jazmín,azahar,tuberosa,ylang-ylang,gardenia,nardo,flor de azahar');put('powder','iris,aldehídos');put('alcohol','ron,whisky,coñac');
put('wood','sándalo,cedro,palo de rosa,cedro rojo,madera,ébano,notas amaderadas,cachemira,ciprés');put('earthy','vetiver,pachulí,musgo de roble,musgo,trufa');
put('resin','ámbar,benjuí,ámbar gris,ambergris,ambroxan');put('smoky','incienso,alquitrán,abedul');put('vanilla','vainilla,vainilla salada,haba tonka');
put('sweet','praliné,caramelo,miel,azúcar moreno,malvavisco,toffee,kulfi,coco');put('gourmand','cacao,café,almendra,castaña,almendra amarga,avellana');
put('musk','almizcle,ambrette');put('leather','cuero,ante');put('tobacco','tabaco');put('oud','oud');
// color propio de algunas notas (si no, el de su categoría)
const COL={rosa:'#e46b8c',violeta:'#8b6fc7',lavanda:'#9b88d3',iris:'#a99bd0',jazmín:'#f3edd8',limón:'#f4e04d',pomelo:'#f5916b',mandarina:'#f6a33a',naranja:'#f39a2e',
 bergamota:'#c8d65a',manzana:'#c7d94a',piña:'#f2c94c',fresa:'#e24a5b',frambuesa:'#d6336c',cereza:'#b0203a',ciruela:'#6b2f5f',casis:'#4a2047',menta:'#64c3a0',
 café:'#5b3a29',cacao:'#6a4232',canela:'#b0612b',cardamomo:'#8ea35a',azafrán:'#e0762b','pimienta rosa':'#e06a7a',vainilla:'#f6efb0','haba tonka':'#5a4637',
 almizcle:'#e6dbe6',sándalo:'#c49a6c',cedro:'#9a6b3f',vetiver:'#7a7a4a',pachulí:'#6b5a3a',incienso:'#9a9a9a',cuero:'#6b3e26',tabaco:'#8c6a3c',oud:'#5a3b2e',ron:'#a0522d','notas marinas':'#4aa3df',salvia:'#8fa58a',enebro:'#4f6d5a'};
const FAMW=[['floral','floral'],['amader','wood'],['orient','resin'],['ámbar','resin'],['ambar','resin'],['aromát','aromatic'],['aromat','aromatic'],['gourmand','sweet'],['cítric','citrus'],['citric','citrus'],
 ['acuát','marine'],['acuat','marine'],['especi','spice'],['frut','fruit'],['cuero','leather'],['fresc','green'],['almizc','musk'],['dulce','sweet'],['ahum','smoky'],['verde','green'],['atalc','powder']];
const lum=h=>{const n=parseInt(h.slice(1),16),r=(n>>16)/255,g=(n>>8&255)/255,b=(n&255)/255;return .2126*r+.7152*g+.0722*b};
const ink=h=>{const L=x=>{x=x<=.03928?x/12.92:((x+.055)/1.055)**2.4;return x},n=parseInt(h.slice(1),16),y=.2126*L((n>>16)/255)+.7152*L((n>>8&255)/255)+.0722*L((n&255)/255);return (y+.05)/.0545>1.05/(y+.05)?'#1d1b18':'#fff'};

// nombres de Parfumo (inglés) en español
const TR={};const tr=l=>l.split(';').forEach(p=>{const [en,es]=p.split('=');TR[en.trim().toLowerCase()]=es.trim()});
tr('bergamot=bergamota;lemon=limón;grapefruit=pomelo;mandarin orange=mandarina;mandarin=mandarina;orange=naranja;bitter orange=naranja amarga;blood orange=naranja sanguina;lime=lima;yuzu=yuzu;neroli=neroli;petitgrain=petitgrain;citron=cidra;citrus notes=notas cítricas;lemon verbena=verbena;verbena=verbena;orange blossom=azahar;green mandarin=mandarina verde;clementine=clementina;kumquat=kumquat');
tr('red fruits=frutos rojos;red fruit=frutos rojos;woods=maderas;apple=manzana;green apple=manzana verde;pineapple=piña;peach=melocotón;pear=pera;strawberry=fresa;melon=melón;blackcurrant=casis;black currant=casis;cassis=casis;raspberry=frambuesa;pomegranate=granada;plum=ciruela;cherry=cereza;red berries=frutos rojos;red currant=grosella roja;quince=membrillo;fig=higo;fig leaf=hoja de higuera;mango=mango;fruity notes=notas afrutadas;lychee=lichi;litchi=lichi;rhubarb=ruibarbo;date=dátil;coconut=coco;apricot=albaricoque;blackberry=mora;blueberry=arándano;passion fruit=maracuyá;watermelon=sandía;banana=plátano;grape=uva;nectarine=nectarina;dried fruits=frutos secos;pink grapefruit=pomelo rosa');
tr('lavender=lavanda;sage=salvia;clary sage=salvia esclarea;mint=menta;peppermint=menta piperita;spearmint=hierbabuena;rosemary=romero;juniper=enebro;juniper berries=bayas de enebro;bay leaf=laurel;basil=albahaca;thyme=tomillo;artemisia=artemisa;geranium=geranio;tarragon=estragón;coriander=cilantro;aromatic notes=notas aromáticas;elemi=elemí;galbanum=gálbano;green notes=notas verdes;tea=té;green tea=té verde;black tea=té negro;mate=mate;bamboo=bambú;pine=pino;cypress=ciprés;fir=abeto;fir balsam=bálsamo de abeto;violet leaf=hoja de violeta;ivy=hiedra;grass=hierba;cucumber=pepino;tomato leaf=hoja de tomate;hay=heno');
tr('sea notes=notas marinas;marine notes=notas marinas;aquatic notes=notas acuáticas;sea salt=sal marina;salt=sal;seaweed=algas;calone=calone;ozonic notes=notas ozónicas;water notes=notas acuáticas;mineral notes=notas minerales');
tr('cinnamon=canela;cardamom=cardamomo;ginger=jengibre;pepper=pimienta;black pepper=pimienta negra;pink pepper=pimienta rosa;sichuan pepper=pimienta de Sichuan;saffron=azafrán;nutmeg=nuez moscada;clove=clavo;cloves=clavo;star anise=anís estrellado;anise=anís;licorice=regaliz;liquorice=regaliz;cumin=comino;caraway=alcaravea;spices=especias;spicy notes=notas especiadas;chili pepper=chile;elemi resin=resina de elemí;baies roses=pimienta rosa');
tr('rose=rosa;bulgarian rose=rosa de Bulgaria;turkish rose=rosa turca;damask rose=rosa damascena;rose de mai=rosa de mayo;may rose=rosa de mayo;centifolia rose=rosa centifolia;violet=violeta;peony=peonía;orchid=orquídea;black orchid=orquídea negra;vanilla orchid=orquídea de vainilla;lotus=loto;lily=lirio;lily of the valley=lirio del valle;muguet=lirio del valle;honeysuckle=madreselva;osmanthus=osmanto;poppy=amapola;narcissus=narciso;jasmine=jazmín;jasmine sambac=jazmín sambac;sambac jasmine=jazmín sambac;tuberose=nardo;ylang-ylang=ylang-ylang;ylang ylang=ylang-ylang;gardenia=gardenia;freesia=fresia;magnolia=magnolia;mimosa=mimosa;heliotrope=heliotropo;iris=iris;orris=iris;orris root=raíz de iris;carnation=clavel;cyclamen=ciclamen;hibiscus=hibisco;cherry blossom=flor de cerezo;floral notes=notas florales;white flowers=flores blancas;frangipani=frangipani;tiare flower=flor de tiaré;lilac=lila;water lily=nenúfar;wisteria=glicinia;rose petals=pétalos de rosa;aldehydes=aldehídos;orange flower=azahar;neroli oil=neroli');
tr('sandalwood=sándalo;cedar=cedro;cedarwood=cedro;virginia cedar=cedro de Virginia;atlas cedar=cedro del Atlas;vetiver=vetiver;patchouli=pachulí;guaiac wood=guayaco;guaiacwood=guayaco;rosewood=palo de rosa;birch=abedul;birch tar=alquitrán de abedul;oakmoss=musgo de roble;oak moss=musgo de roble;moss=musgo;woody notes=notas amaderadas;woods=maderas;cashmere wood=madera de cachemira;cashmeran=cashmeran;ebony=ébano;ebony wood=ébano;oud=oud;agarwood=oud;agarwood (oud)=oud;driftwood=madera flotante;papyrus=papiro;cypriol=cypriol;teak=teca;truffle=trufa;iso e super=iso e super;akigalawood=akigalawood;mahogany=caoba;palisander=palisandro;oak=roble;pine tree=pino');
tr('amber=ámbar;ambergris=ámbar gris;ambroxan=ambroxan;ambrox=ambroxan;ambrette=ambreta;ambrette seed=semilla de ambreta;labdanum=ládano;benzoin=benjuí;incense=incienso;olibanum=olíbano;frankincense=incienso;myrrh=mirra;opoponax=opopónaco;tolu balsam=bálsamo de tolú;peru balsam=bálsamo del Perú;styrax=estoraque;resins=resinas;balsamic notes=notas balsámicas;copal=copal');
tr('vanilla=vainilla;bourbon vanilla=vainilla bourbon;madagascar vanilla=vainilla de Madagascar;tonka bean=haba tonka;tonka=haba tonka;praline=praliné;caramel=caramelo;honey=miel;brown sugar=azúcar moreno;sugar=azúcar;marshmallow=malvavisco;toffee=toffee;cocoa=cacao;cacao=cacao;chocolate=chocolate;dark chocolate=chocolate negro;coffee=café;almond=almendra;bitter almond=almendra amarga;chestnut=castaña;hazelnut=avellana;pistachio=pistacho;milk=leche;cream=nata;whipped cream=nata montada;cotton candy=algodón de azúcar;candy=caramelo;rum=ron;whiskey=whisky;whisky=whisky;cognac=coñac;brandy=brandy;gin=ginebra;champagne=champán;wine=vino;red wine=vino tinto;bitter orange liqueur=licor de naranja;liquor=licor;butter=mantequilla;rice=arroz;bread=pan;biscuit=galleta;cookie=galleta;nutty notes=notas de frutos secos;gourmand notes=notas gourmand;maple syrup=sirope de arce;cinnamon bark=corteza de canela');
tr('musk=almizcle;white musk=almizcle blanco;musks=almizcles;cashmere musk=almizcle de cachemira;leather=cuero;suede=ante;tobacco=tabaco;tobacco leaf=hoja de tabaco;smoke=humo;smoky notes=notas ahumadas;animalic notes=notas animales;civet=civeta;castoreum=castóreo;powdery notes=notas atalcadas;soap=jabón;powder=talco;earthy notes=notas terrosas;salty notes=notas saladas;metallic notes=notas metálicas;cotton=algodón;clean notes=notas limpias');
let O_es;tr('praliné=praliné;cistus=cisto;pimento=pimienta de Jamaica;pimento leaf=hoja de pimienta de Jamaica;citrus fruits=cítricos;davana=davana;siam benzoin=benjuí de Siam;akigalawood®=akigalawood;hyacinth=jacinto;hedione=hedione;juniper berry=baya de enebro;gaiac wood=guayaco;cashmere=cachemira;tangerine=mandarina;vervain=verbena;vodka=vodka;blond woods=maderas rubias;precious woods=maderas preciosas;pine needle=aguja de pino;pine needles=agujas de pino;leathery notes=notas de cuero;olive wood=madera de olivo;rose water=agua de rosas;white blossoms=flores blancas;amberwood=madera ambarada;water jasmine=jazmín de agua;ambrofix=ambrofix;oregano=orégano;bitter orange leaf=hoja de naranjo amargo;coconut cream=crema de coco;banana leaf=hoja de plátano;jasminum auriculatum=jazmín auriculatum;orcanox=orcanox;blackcurrant liqueur=licor de casis;lichen=liquen;maté=mate;aniseed=anís;cade juniper wood=enebro de la miera;himalayan cedar=cedro del Himalaya;mineral amber=ámbar mineral;neptune grass=posidonia;santolina=santolina;balsa wood=madera de balsa;crystallised moss=musgo cristalizado;nashi pear=pera nashi;buchu=buchu;african marigold=tagete;papaya=papaya;mahogany wood=caoba;creamy notes=notas cremosas;champaca=champaca;persimmon=caqui;citrus leaf=hoja de cítrico;kingwood=palo violeta;finger lime=lima caviar;cherry hill peony=peonía;dragon fruit=pitahaya;currant=grosella;seawater=agua de mar;orris butter=manteca de iris;absinth=absenta;absinthe=absenta;blackwood=madera negra;gin fizz=gin fizz;chamomile=manzanilla;hawthorn=espino blanco;mace=macis;amber notes=notas ambaradas;fig wood=madera de higuera;myrtle=mirto;grapefruit zest=piel de pomelo;bluebell=jacinto silvestre;tarocco orange=naranja tarocco;madonna lily=azucena;ironwood=madera de hierro;rangoon creeper=enredadera de Rangún;jasminum grandiflorum=jazmín grandiflorum;pear blossom=flor de peral;blossoms=flores;sclarene=sclarene;flintstone=pedernal;geranium leaf=hoja de geranio;goldenwood®=goldenwood;cedar leaf=hoja de cedro;musky notes=notas almizcladas;african violet=violeta africana;birch leaf=hoja de abedul;fig tree root=raíz de higuera;orris concrete=concreto de iris;olive tree=olivo;bubinga wood=bubinga;exotic woods=maderas exóticas;meringue=merengue;roasted notes=notas tostadas;coconut palmwood=madera de cocotero;oriental woods=maderas orientales;camellia=camelia;oak wood=roble;ambrettolide=ambrettolide;moxalone®=moxalone;sylkolide™=sylkolide;iris pallida=iris pallida;blackcurrant bud=yema de casis;apricot blossom=flor de albaricoque;arabica coffee=café arábica;candied fruits=frutas confitadas;mahonial®=mahonial;tropical notes=notas tropicales;helvetolide®=helvetolide;mock-orange=celinda;evernyl=evernyl;cassia=casia;clearwood™=clearwood;caramelized coffee bean=café caramelizado;mugwort=artemisa;serenolide=serenolide;amberketal=amberketal;salted vanilla=vainilla salada;ginger lily=lirio de jengibre;blue iris=iris azul;coffee berry=fruto del café;cranberry=arándano rojo;griotte syrup=sirope de guinda;cherry liqueur=licor de cereza;kulfi=kulfi;mastic=almáciga;acajou wood=caoba;ice=hielo;heliotropin=heliotropina;pepperwood™=pepperwood;chinotto=chinotto;lemon blossom=flor de limonero;mediterranean fruits=frutas mediterráneas;bergamot leaf=hoja de bergamota;datura=datura;operanide®=operanide;zest=piel;lemon zest=piel de limón;bergamot zest=piel de bergamota;provençal lavender=lavanda de Provenza;provençal clary sage=salvia esclarea;guatemala patchouli=pachulí;guatemala cardamom=cardamomo;nigerian ginger=jengibre;comorian ylang-ylang=ylang-ylang;ceylonese sandalwood=sándalo;mysore sandalwood=sándalo de Mysore;ceylonese cinnamon leaf=hoja de canela;woodland strawberry=fresa silvestre;arabica=café arábica');
const ORIG=/^(?:calabrian|sicilian|italian|haitian|indonesian|madagascan|madagascar|indian|egyptian|moroccan|turkish|bulgarian|tunisian|egyptian|papua new guinean|venezuelan|new caledonian|australian|chinese|virginian|virginia|texas|atlas|bourbon|tahitian|mexican|brazilian|sri lankan|guatemalan|grasse|florentine|tuscan|spanish|french|provence|ceylon|jamaican|java|ethiopian|somalian|omani|cambodian|laotian|vietnamese|thai|japanese|guatemala|guatemalan|nigerian|comorian|ceylonese|mysore|provençal|indian|egyptian|bitter|green|sweet|white|black|red|pink|dark|wild|fresh|dry|smoked|roasted|candied|absolute|essence)\s+/;
O_es=n=>{const l=n.trim().toLowerCase().replace(/ absolute$| essence$| oil$| accord$/,'');if(TR[l])return TR[l];let x=l;for(let k=0;k<3&&ORIG.test(x);k++){x=x.replace(ORIG,'');if(TR[x])return TR[x]}return n.trim().toLowerCase()};
const KW=[[/limón|lima|pomelo|bergam|mandarin|naranja|cítric|yuzu|cidra/,'citrus'],[/rosa|violeta|peon|orquíd|lirio|flor|azahar|magnolia|fresia|mimosa|osmant|clavel|hibisc|heliotrop|lila/,'floral'],[/jazmín|nardo|ylang|gardenia|tiaré|frangipani/,'white'],
 [/pimienta|canela|cardamom|jengibre|azafrán|nuez|clavo|anís|especi|comino/,'spice'],[/madera|cedro|sándalo|abedul|guayaco|ébano|roble|caoba|ciprés|papiro|teca/,'wood'],[/musgo|pachulí|vetiver|terros|trufa/,'earthy'],
 [/ámbar|ambr|ládano|benjuí|resin|balsam|bálsamo|mirra|opop|estoraque|copal/,'resin'],[/incienso|olíbano|humo|ahumad|alquitrán/,'smoky'],[/vainilla|tonka/,'vanilla'],[/cacao|chocolate|café|almendra|avellana|castaña|pistacho|leche|nata|galleta|pan|arroz|mantequilla/,'gourmand'],
 [/caramel|praliné|miel|azúcar|malvavisco|toffee|coco|algodón de azúcar|sirope/,'sweet'],[/almizcle|ambreta|jabón|limpi|algodón/,'musk'],[/talco|atalc|aldehíd|iris/,'powder'],[/cuero|ante|animal|civeta|castóreo/,'leather'],[/tabaco/,'tobacco'],[/oud/,'oud'],
 [/ron|whisky|coñac|brandy|ginebra|champán|vino|licor/,'alcohol'],[/marin|acuát|sal\b|algas|ozón|mineral|calone/,'marine'],[/té\b|mate|bambú|pino|abeto|hierba|hoja|pepino|verde|gálbano|hiedra|heno/,'green'],[/lavanda|salvia|menta|hierbabuena|romero|enebro|laurel|albahaca|tomillo|artemisa|geranio|estragón|cilantro|aromát|elemí/,'aromatic'],
 [/manzana|piña|melocot|pera|fresa|melón|casis|frambuesa|granada|ciruela|cereza|frut|grosella|membrillo|higo|mango|lichi|ruibarbo|dátil|albaric|mora|arándano|maracuy|sandía|plátano|uva|nectarina/,'fruit']];
const catOf=k=>N[k]||(KW.find(([r])=>r.test(k))||[,'wood'])[1];
const mk=(name,k,lvl,w)=>{const es=O_es(name),key=es.toLowerCase(),c=catOf(key);return {n:es,key,cat:c,lvl:lvl||CAT[c][2],color:COL[key]||CAT[c][1],k,w:w||1}};
const ACC={fresh:['Fresco','#8fd3f4'],spicy:['Especiado','#c0392b'],synthetic:['Sintético','#b9c3d6'],citrus:['Cítrico','#f2e35b'],woody:['Amaderado','#8b5a2b'],sweet:['Dulce','#c8323d'],floral:['Floral','#f19cbb'],fruity:['Afrutado','#f08a5d'],
 powdery:['Atalcado','#c9bdb5'],oriental:['Oriental','#9c4a3c'],gourmand:['Gourmand','#a8743a'],resinous:['Resinoso','#9a5214'],leathery:['Cuero','#6b3e26'],smoky:['Ahumado','#6c6c6c'],green:['Verde','#6bbf59'],aquatic:['Acuático','#4aa3df'],
 earthy:['Terroso','#6d7b4b'],animal:['Animal','#7a5a46'],creamy:['Cremoso','#f2e6cf'],chypre:['Chipre','#5f6b3c'],fougere:['Fougère','#2f7562'],'fougère':['Fougère','#2f7562'],aromatic:['Aromático','#2f7562'],herbal:['Herbal','#7f9a6a'],
 aldehydic:['Aldehídico','#dfe6ee'],musky:['Almizclado','#e6dbe6'],ambery:['Ámbar','#9a5214'],amber:['Ámbar','#9a5214'],boozy:['Alcohólico','#a8323e'],tobacco:['Tabaco','#8c6a3c'],salty:['Salado','#9fb7c4'],mineral:['Mineral','#9aa5ab']};
const O={CAT};O.NOTAS={};O.rec=i=>O.NOTAS[`${i.brand}|${i.name}|${i.conc}`];
E.pre.push(()=>fetch(E.DATA+'notas.json').then(r=>r.ok?r.json():{}).then(j=>{O.NOTAS=j||{}}).catch(()=>{}));
O.notes0=i=>(i.p?.notes||'').split(/,\s*/).filter(Boolean).map((n,k)=>{n=O_es(n);const key=n.toLowerCase().trim(),c=N[key]||'wood';return {n,key,cat:c,lvl:CAT[c][2],color:COL[key]||CAT[c][1],k}});
O.es=n=>O_es(n);
O.notes=i=>{const r=O.rec(i);if(!r||!(r.levels&&Object.keys(r.levels).length||r.flat?.length))return O.notes0(i);let k=0;const out=[];
  if(r.levels&&Object.keys(r.levels).length)for(const lv of ['top','heart','base'])(r.levels[lv]||[]).forEach(([n,w])=>out.push(mk(n,k++,lv,w)));
  else r.flat.forEach(([n,w])=>out.push(mk(n,k++,'flat',w)));
  const seen=new Set();return out.filter(n=>{const t=n.lvl+n.key;if(seen.has(t))return false;seen.add(t);return true})};
O.accords=i=>{const r=O.rec(i);if(r?.accords?.length){return r.accords.slice(0,8).map(([a,v])=>{const m=ACC[R.norm(a)]||[a,'#b0a89c'];return {a:m[0],v,c:m[1],pct:v}})}
  const w={};const add=(c,v)=>{const a=CAT[c][0];w[a]=(w[a]||0)+v;w['@'+a]=CAT[c][1]};
  R.norm(i.p?.fam||'').split(/\s+/).forEach((x,k)=>{const m=FAMW.find(([p])=>x.startsWith(R.norm(p)));if(m)add(m[1],k?80:100)});
  O.notes(i).forEach(n=>add(n.cat,70-n.k*12));
  const list=Object.keys(w).filter(k=>k[0]!=='@').map(a=>({a,v:w[a],c:w['@'+a]})).sort((x,y)=>y.v-x.v).slice(0,7),mx=list[0]?.v||1;
  return list.map(x=>({...x,pct:Math.round(38+62*x.v/mx)}))};
O.when=i=>{const se=i.p?.se||[],u=R.norm(i.p?.use||'');
  return [['Invierno','snow','#8fd3f4',se.includes('Invierno')],['Primavera','leaf','#9be37a',se.includes('Primavera')],['Verano','umb','#f28b82',se.includes('Verano')],['Otoño','maple','#f4b46b',se.includes('Otoño')],
   ['Día','sun','#f6a623',/dia|diario|oficina|deporte/.test(u)],['Noche','moon','#8fb6e0',/noche|fiesta|cita|evento|tarde/.test(u)]].map(([l,ic,c,on])=>({l,ic,c,on}))};

// iconos de cuándo usarlo (trazo, a lo Fragrantica)
const W={snow:'<path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7"/><path d="m9 4 3 2 3-2M9 20l3-2 3 2M3.5 10.5 5 7.5 2.5 6M21.5 13.5 19 16.5l2.5 1.5M3.5 13.5l1.5 3-2.5 1.5M21.5 10.5 19 7.5 21.5 6"/>',
 leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2 2 4.2 2 8 0 5.5-4.8 10-10 10Z"/><path d="M2 21c0-3 1.9-5.4 5.2-6.1C9.5 14.4 12 13 13 12"/>',
 umb:'<path d="M22 12a10 10 0 0 0-20 0Z"/><path d="M12 12v8a2 2 0 0 0 4 0"/><path d="M12 2v1"/>',
 maple:'<path d="M12 22v-6M12 16l-5 2 1-4-5-3 3-1-1-4 4 2 3-6 3 6 4-2-1 4 3 1-5 3 1 4Z"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/><path d="M19 3v4M17 5h4"/>'};
const wic=k=>`<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${W[k]}</svg>`;

// dibujo de cada nota: azulejo con el color de la nota y el trazo de su familia
const G={citrus:'<circle cx="24" cy="24" r="13"/><path d="M24 11v26M11 24h26M15 15l18 18M33 15 15 33"/>',fruit:'<circle cx="24" cy="27" r="12"/><path d="M24 15c0-4 2-6 5-7M24 15c-3-3-7-3-9-1 3 2 6 2 9 1"/>',
 aromatic:'<path d="M24 40V12"/><path d="M24 16c-5-1-7-4-7-6 4 0 7 2 7 6Zm0 8c5-1 7-4 7-6-4 0-7 2-7 6Zm0 8c-5-1-7-4-7-6 4 0 7 2 7 6Z"/>',green:'<path d="M14 36c0-14 8-22 22-24-1 14-9 22-22 24Z"/><path d="M14 36 28 20"/>',
 marine:'<path d="M8 20c4-4 8-4 12 0s8 4 12 0 6-3 8-1M8 28c4-4 8-4 12 0s8 4 12 0 6-3 8-1"/>',spice:'<path d="M24 8l3.5 10.5L38 22l-10.5 3.5L24 36l-3.5-10.5L10 22l10.5-3.5Z"/>',
 floral:'<circle cx="24" cy="24" r="4"/><path d="M24 20c-3-6-1-11 0-12 1 1 3 6 0 12Zm4 2c4-5 9-6 11-5-1 2-5 6-11 5Zm-1 6c6 1 9 5 9 7-2 0-7-1-9-7Zm-6 0c-2 6-7 7-9 7 0-2 3-6 9-7Zm-1-6c-6 1-10-3-11-5 2-1 7 0 11 5Z"/>',
 white:'<circle cx="24" cy="24" r="3.5"/><path d="M24 20.5V9M27.5 24H39M24 27.5V39M20.5 24H9M26.5 21.5l8-8M26.5 26.5l8 8M21.5 26.5l-8 8M21.5 21.5l-8-8"/>',powder:'<circle cx="18" cy="26" r="7"/><circle cx="29" cy="22" r="8"/><circle cx="27" cy="32" r="5"/>',
 alcohol:'<path d="M16 10h16l-2 16a6 6 0 0 1-12 0Z"/><path d="M24 32v7M18 39h12M17 18h14"/>',wood:'<ellipse cx="24" cy="24" rx="13" ry="13"/><ellipse cx="24" cy="24" rx="8" ry="8"/><ellipse cx="24" cy="24" rx="3" ry="3"/>',
 earthy:'<path d="M10 34c4-8 9-12 14-12s10 4 14 12Z"/><path d="M24 22V10M20 14l4-4 4 4"/>',resin:'<path d="M24 8c6 8 10 14 10 19a10 10 0 0 1-20 0c0-5 4-11 10-19Z"/>',smoky:'<path d="M18 40c-4-6 6-8 2-14s6-8 2-16M28 40c-4-6 6-8 2-14s4-8 2-12"/>',
 vanilla:'<path d="M14 38C20 30 28 18 34 10"/><path d="M17 36c6-7 13-17 17-24"/><path d="M30 10c3-1 6 0 7 2-2 2-5 2-7-2Z"/>',sweet:'<rect x="12" y="16" width="24" height="16" rx="4"/><path d="M12 24H6l3-4M36 24h6l-3-4"/>',
 gourmand:'<ellipse cx="24" cy="24" rx="10" ry="14" transform="rotate(30 24 24)"/><path d="M18 14c4 6 8 14 12 20"/>',musk:'<circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="6" stroke-dasharray="2 3"/>',
 leather:'<rect x="11" y="11" width="26" height="26" rx="5"/><path d="M15 15h18v18H15Z" stroke-dasharray="2.5 2.5"/>',tobacco:'<path d="M24 40C12 32 12 16 24 8c12 8 12 24 0 32Z"/><path d="M24 12v26M24 20l-5-3M24 26l5-3M24 32l-5-3"/>',
 oud:'<path d="M16 38V14l8-6 8 6v24Z"/><path d="M16 22h16M16 30h16"/>'};
// dibujo propio para las notas más frecuentes, para que no compartan el de su familia (ámbar y resinas, cedro y sándalo…)
const NG={'ámbar':'<path d="M24 8 37 16v16l-13 8-13-8V16Z"/><path d="M24 8v32M11 16l26 16M37 16 11 32"/>',
 'sándalo':'<rect x="10" y="14" width="28" height="8" rx="4"/><rect x="14" y="26" width="24" height="8" rx="4"/><path d="M14 18h4M20 30h4"/>',
 'cedro':'<path d="M24 8 12 26h7l-5 8h20l-5-8h7Z"/><path d="M24 34v6"/>',
 'vetiver':'<path d="M14 40c0-12 2-20 6-28M24 40c0-12 0-22 0-30M34 40c0-12-2-20-6-28M19 40c-2-8-6-14-10-16M29 40c2-8 6-14 10-16"/>',
 'pachulí':'<path d="M24 40c-10-6-14-16-10-28 8 2 14 8 14 16 0 5-2 9-4 12Z"/><path d="M24 40c-2-10-4-18-8-26M20 28l-5-2M22 20l-4-3"/>',
 'haba tonka':'<path d="M14 30c-3-8 4-18 14-19 7 0 10 5 7 11-3 8-17 15-21 8Z"/><path d="M17 27c5-2 11-7 14-12"/>',
 'pimienta rosa':'<circle cx="18" cy="20" r="5"/><circle cx="30" cy="18" r="5"/><circle cx="24" cy="30" r="5"/><circle cx="34" cy="31" r="4"/>',
 'incienso':'<path d="M18 40h12M20 40l2-12h4l2 12"/><path d="M24 26c-4-4 4-6 0-10s4-6 0-8"/>',
 'canela':'<path d="M14 36 34 12"/><path d="M18 38 38 14"/><path d="M12 32c-2 3 0 7 4 6M32 10c3-1 7 1 6 5"/>',
 'café':'<ellipse cx="24" cy="24" rx="11" ry="15" transform="rotate(25 24 24)"/><path d="M19 13c6 6 4 16 10 22"/>',
 'almizcle':'<circle cx="24" cy="24" r="12"/><circle cx="24" cy="24" r="6" stroke-dasharray="2 3"/>',
 'lavanda':'<path d="M24 42V14"/><ellipse cx="24" cy="12" rx="3" ry="4"/><ellipse cx="20" cy="19" rx="3" ry="4"/><ellipse cx="28" cy="19" rx="3" ry="4"/><ellipse cx="20" cy="26" rx="3" ry="4"/><ellipse cx="28" cy="26" rx="3" ry="4"/>'};
O.tile=(n,size=56,label=true)=>`<button class="note" type="button" data-note="${esc(n.key)}" title="Ver perfumes con ${esc(n.key)}"><span class="nt" style="--nc:${n.color};--ni:${ink(n.color)};width:${size}px;height:${size}px"><svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${NG[n.key]||G[n.cat]||G.wood}</svg></span>${label?`<span class="nl">${esc(n.n)}</span>`:''}</button>`;

O.accordsHTML=i=>{const a=O.accords(i);if(!a.length)return '';
  return `<div class="acc" role="list" aria-label="Acordes principales">${a.map(x=>`<div class="ab" role="listitem" style="--w:${x.pct}%;--ac:${x.c};--ai:${ink(x.c)}"><span>${x.a}</span><b class="tr"><s></s></b><i>${x.pct} %</i></div>`).join('')}</div>
   <div class="accstack" aria-hidden="true">${a.map(x=>`<i style="flex:${x.v};background:${x.c}" title="${x.a}"></i>`).join('')}</div>
   <div class="acclegend" aria-hidden="true">${a.map(x=>`<span><i style="background:${x.c}"></i>${x.a}</span>`).join('')}</div>`};
O.pyramidHTML=i=>{const ns=O.notes(i),L=[['top','Notas de salida'],['heart','Corazón'],['base','Fondo'],['flat','Notas']],real=!!O.rec(i)?.src;
  const size=(n,j)=>real&&n.w>1?40+n.w*6:(j?52:68);
  return `<div class="pyr">${L.map(([k,l])=>{const g=ns.filter(n=>n.lvl===k);return g.length?`<div class="lv lv-${k}"><h3 class="lvh"><span>${l}</span></h3><div class="nts">${g.map((n,j)=>O.tile(n,size(n,j))).join('')}</div></div>`:''}).join('')}</div>`};
O.srcHTML=i=>{const r=O.rec(i),pf=r?.src==='parfumo',lsrc=r?.levels_src||(pf?'parfumo':r?.src),SH={laguna:'Perfumerías Laguna',avenida:'Perfumerías Avenida',parejo:'Perfumería Parejo',sabina:'Sabina',paco:'Paco Perfumerías'};
  if(!r?.src)return 'Notas clasificadas por tipo de ingrediente. Toca una para buscar perfumes que la lleven.';
  const lk=(u,t)=>`<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>`;const has=r.levels&&Object.keys(r.levels).length;
  if(!has)return `Notas y acordes según ${lk(r.url,'Parfumo')}, que no separa salida, corazón y fondo para este perfume. Toca una nota para buscarla.`;
  if(lsrc==='parfumo')return `Pirámide y acordes según ${lk(r.url,'Parfumo')}. Toca una nota para buscar perfumes que la lleven.`;
  const shop=String(lsrc).replace('tienda:','');return `Pirámide según la ficha de ${lk(r.levels_url||r.url,SH[shop]||shop)}${pf?` y acordes según ${lk(r.url,'Parfumo')}`:''}. Toca una nota para buscarla.`};
O.whenHTML=i=>`<div class="when">${O.when(i).map(w=>`<div class="wi${w.on?' on':''}" style="--wc:${w.c}">${wic(w.ic)}<span class="wl">${w.l}</span><span class="wb" role="img" aria-label="${w.l}: ${w.on?'recomendado':'poco indicado'}"><i style="width:${w.on?92:14}%"></i></span></div>`).join('')}</div>`;

// sección de inicio "Por cómo huelen": cada familia con sus notas más típicas
O.famSection=(gs,title='Por cómo huelen')=>{const rows=E.FAMS.map(([k,n,c])=>{const its=gs.filter(x=>E.famOf(x.cur)?.[0]===k);if(!its.length)return '';
   const cnt={};its.forEach(x=>O.notes(x.cur).forEach(t=>{(cnt[t.key]=cnt[t.key]||{t,c:0}).c++}));
   const top=Object.values(cnt).sort((a,b)=>b.c-a.c).slice(0,6);
   return `<div class="fr" style="--c:${c}"><h3><button type="button" data-fam="${k}"><i class="dot" style="--c:${c}"></i>${n}<small>${its.length} perfumes</small></button></h3><div class="nts">${top.map((o,j)=>O.tile(o.t,j<2?64:52)).join('')}</div></div>`}).join('');
  return `<section class="sec famsec" aria-labelledby="hFam"><div class="sec-h"><div><h2 id="hFam">${title}</h2><p>Toca una familia para ver sus perfumes, o una nota para buscarla</p></div></div><div class="frs">${rows}</div></section>`};

O.block=i=>`<div class="block olfb"><div class="olfp"><h2 class="ph">Acordes principales</h2>${O.accordsHTML(i)}</div>
  <div class="olfp"><h2 class="ph">Pirámide del perfume</h2>${O.pyramidHTML(i)}<p class="olfnote">${O.srcHTML(i)}</p></div>
  <div class="olfp"><h2 class="ph">Cuándo usarlo</h2>${O.whenHTML(i)}</div>
  <p class="rmeta">Duración ${'●'.repeat(i.p.dur)}${'○'.repeat(5-i.p.dur)} · Estela ${'●'.repeat(i.p.sil)}${'○'.repeat(5-i.p.sil)} · ${esc(i.p.use)}</p></div>`;
E.olf=i=>O.block(i);
// notas reales en el buscador: «vainilla tabaco» encuentra los que llevan las dos
O.index=()=>{if(O.ix||!E.D)return;for(const it of E.D.items)it.nx=O.notes(it).map(n=>n.key).join(' ')+' '+O.accords(it).map(a=>a.a).join(' ');O.ix=1};
// parecido por olor: coseno entre acordes y notas
const vec=i=>{const v={};O.accords(i).forEach(a=>v['a:'+a.a]=(a.pct||a.v)/100);O.notes(i).forEach(n=>v['n:'+n.key]=Math.max(v['n:'+n.key]||0,.6));return v};
const cos=(a,b)=>{let d=0,x=0,y=0;for(const k in a){x+=a[k]*a[k];if(b[k])d+=a[k]*b[k]}for(const k in b)y+=b[k]*b[k];return d/Math.sqrt(x*y||1)};
E.simOlf=x=>{const me=vec(x.cur);return E.all().filter(y=>y.key!==x.key&&y.cur.b&&y.cur.brand+y.cur.name!==x.cur.brand+x.cur.name).map(y=>({y,s:cos(me,vec(y.cur))})).filter(o=>o.s>.45).sort((a,b)=>b.s-a.s).slice(0,8).map(o=>o.y)};
// los que huelen parecido y cuestan menos (por 100 ml)
E.simCheaper=x=>{const mine=x.cur.b&&R.per100(x.cur);return mine?E.simOlf(x).filter(y=>R.per100(y.cur)<mine*.9):[]};
const L0=E.list,D0=E.dirty,B0=E.labels,A0=E.all;
E.all=()=>{O.index();return A0()};
E.list=s=>{O.index();return L0(s).filter(x=>!O.nf||O.notes(x.cur).some(n=>n.key===O.nf))};
E.dirty=()=>{const d=D0();if(O.nf)d.push('note');return d};E.labels=()=>({...B0(),note:'Con '+O.nf});
document.addEventListener('click',e=>{if(e.target.closest('[data-unset="note"],[data-clearall]'))O.nf=null},true);
document.addEventListener('click',e=>{const b=e.target.closest('[data-note]');if(!b)return;O.nf=b.dataset.note;E.FAM=null;E.limit=24;if(location.hash==='#catalogo')E.route();else location.hash='#catalogo'});
window.O=O;
})();
