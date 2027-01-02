"""Build the printable set from local capture output and the existing coloring masters."""
from reportlab import rl_config
rl_config.useA85=False
from pathlib import Path
import json
import fitz
from PIL import Image
from fontTools.ttLib import TTFont as WebFont
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics as fm
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import simpleSplit, ImageReader
from reportlab.lib.colors import HexColor

root=Path('test-results/guide')
ver=(root/'version').read_text()
assert ver in Path('game.html').read_text()
facts=json.loads((root/'facts.json').read_text())
assert len(facts)==47
for family,path in [('R','DMSans_400Regular'),('B','DMSans_700Bold'),('H','Fraunces_700Bold')]:
    font=WebFont('media/'+path+'.woff2',recalcTimestamp=False)
    font.flavor=None
    target=root/(family+'.ttf')
    font.save(target)
    fm.registerFont(TTFont(family,str(target)))
# Re-embed the original illustrations with no redraw, crop or recompression.
colorfile='refinery-coloring-book.pdf'
with fitz.open(colorfile) as art:
    assert len(art)==3
    source=[art.extract_image(p.get_images()[0][0])['image'] for p in art]
for name,raw in zip(['blend','tower','pumps'],source):
    (root/(name+'.jpg')).write_bytes(raw)
navy='#10334F';ink='#1A3A50';teal='#006A69';orange='#B44614';pale='#E9F5F2';gray='#486277';white='#FFFFFF';rule='#BDD1D6'
base='https://fuelingcuriosity.com/'
guide='educator-guide.pdf'
pack='fueling-curiosity-stem-activity-pack.pdf'
worksheet='student-worksheet.pdf'
key='teacher-key.pdf'
def begin(file,title,section):
    global c,number,sectionName,current
    current=file;number=0;sectionName=section
    c=canvas.Canvas(str(root/file),pagesize=(612,792),invariant=1,pageCompression=1)
    c.setAuthor('Taylor Bloomquist');c.setTitle(title+' | Fueling Curiosity')
def box(x,y,w,h,col,r=0):
    c.setFillColor(HexColor(col));c.roundRect(x,792-y-h,w,h,r,stroke=0,fill=1)
def txt(x,y,s,size=12,font='R',col=ink,width=526):
    s=s.replace('₂','2').replace('₃','3').replace('₄','4')
    for ch in s:
        assert ord(ch) in fm.getFont(font).face.charWidths,repr(ch)
    length=fm.stringWidth(s,font,size)
    assert length<=width+1 and length+x<590,(current,number,s,length,width)
    c.setFillColor(HexColor(col));c.setFont(font,size);c.drawString(x,792-y,s)
def para(x,y,s,w=520,size=12,lead=16,font='R',col=ink):
    for line in simpleSplit(s,font,size,w):
        txt(x,y,line,size,font,col,w);y+=lead
    return y
def link(x,y,w,h,to):
    rect=(x,792-y-h,x+w,792-y)
    if type(to)==int:c.linkRect('',str(to),rect,thickness=0)
    else:c.linkURL(base+to,rect,thickness=0)
def page(title,tag='',desc=''):
    global number
    if number:c.showPage()
    number+=1;c.bookmarkPage(str(number));c.addOutlineEntry(title,str(number))
    box(39,32,6,12,'#EF772E',2)
    txt(53,42,'FUELING CURIOSITY     /     '+sectionName.upper(),9,'B',teal)
    if current==guide:
        txt(462,42,'CONTENTS',9,'B',teal);link(453,27,63,23,1)
    txt(535,42,f'{number:02}',10,'B',navy)
    txt(39,86,title,25,'H',navy)
    if tag:txt(40,109,tag,11,'B',orange)
    if desc:assert para(40,133,desc,size=12)<=183,title
    box(39,739,534,1,rule)
    txt(39,757,'fuelingcuriosity.com   /   '+('Game '+ver if current==guide else 'Classroom resources'),9,'B',teal)
    link(35,743,206,21,'educators.html')
    txt(39,772,'Free to print and share for classroom, library and family use. Not for resale.',8.7,'R',gray)
def finish():
    c.save()
    print(current,number,(root/current).stat().st_size)
def picture(name,x,y,w,h):
    dest=root/(name+'.jpg')
    if name not in ['blend','tower','pumps']:
        im=Image.open(root/(name+'.png')).convert('RGB')
        im.save(dest,quality=87,subsampling=0,optimize=True)
    iw,ih=Image.open(dest).size
    scale=min(w/iw,h/ih)
    c.drawImage(str(dest),x+(w-iw*scale)/2,792-y-h+(h-ih*scale)/2,iw*scale,ih*scale)
def lines(x,y,w,n,gap=27):
    for i in range(n):box(x,y+gap*i,w,.7,rule)
def step(y,num,title,body):
    box(39,y-17,31,28,pale,6);txt(48,y+2,str(num),14,'B',teal)
    txt(82,y,title,14,'B',navy);return para(82,y+21,body,477)
def note(y,title,body,h=90):
    box(39,y,531,h,pale,10);txt(54,y+24,title,13,'B',teal)
    assert para(54,y+45,body,492,11.6,15)<y+h+9,(title,body)
def student():
    page('Trace your fuel','PARTNER WORKSHEET    /    30 MINUTES')
    txt(40,145,'Pair ____________________________    Player ________    Date __________________',11)
    step(189,1,'Predict','Where will the lightest gases leave the tower? Is that end hotter or cooler?')
    lines(82,246,475,1)
    step(289,2,'Record three stops','Pick one product. Draw or describe what happens to it at each stop.')
    for i in range(3):
        x=40+i*179
        box(x,340,169,142,rule,7);box(x+1,341,167,140,white,7)
        txt(x+11,363,'STOP '+str(i+1),10,'B',teal)
    step(523,3,'Explain one change','Which unit separated a mixture or changed a molecule? How did it work?')
    lines(82,582,475,2)
    step(654,4,'Choose a delivery','Who needs this fuel? Which delivery method fits? Give one clue from the order.')
    lines(82,702,475,2,22)
def routes():
    page('Which way did the oil go?','TEACHER KEY    /    GAME WORKSHEET','Pairs begin at the well, wash the crude and choose a product at the tower. Ask where their routes first split.')
    for i,(label,body) in enumerate([
        ('LPG','Join small molecules in alkylation. Blend and test gasoline.'),
        ('Naphtha','Remove sulfur, rearrange molecules in the reformer, then blend gasoline.'),
        ('Jet fuel','Swap pumps, remove sulfur and inspect the batch.'),
        ('Diesel','Inspect the pipes, remove sulfur and add small doses.'),
        ('Residue','Lower the pressure in the vacuum tower. Send gas oil to the FCC or bottoms to the coker.')]):
        y=173+i*55
        if i%2==0:box(39,y,532,54,pale,4)
        txt(51,y+23,label,12,'B',teal);para(154,y+21,body,395,11.6,15)
    txt(40,482,'One possible answer',18,'H',navy)
    para(40,509,'The lightest gases leave near the cooler top. My three stops were the distillation tower, hydrotreater and reformer. The tower separates a mixture by boiling range. The reformer changes how atoms are connected. A truck can deliver the gasoline to a station that has road access.',521,12,17)
    note(604,'Three points for an explanation','Give one point for three stops in a plausible order, one for a correct change and one for connecting the delivery method to a customer clue. Accept other routes supported by the game.',104)
begin(guide,'The Great Refinery Run • Illustrated educator guide '+ver,'Game guide')
page('The Great Refinery Run','ILLUSTRATED EDUCATOR GUIDE    /    30 MINUTES    /    PAIRS')
picture('mode',39,134,138,292)
txt(195,162,'Where does a barrel go?',20,'H',navy)
y=para(195,191,'Open the classroom game using the link below. On the regular start screen, tap Educators or Educator mode and switch Classroom settings to On. Tap Done.',359)
y=para(195,y+10,'Check for the tick beside Educators. Outside links and sound effects are off. Listen still works. Choose a player number from 1 to 36 and record it on paper.',359)
box(195,360,259,39,teal,7);txt(209,385,'Open the classroom game  →',13,'B',white);link(195,360,259,39,'game.html?educator=1')
txt(40,457,'Find a page',18,'H',navy)
for i,s in enumerate(['Partner lesson','Student worksheet','Route answer key','Extraction and desalting','Distillation and vacuum','Coking and cracking','Sulfur removal and recovery','Pumps and pipe inspection','Alkylation and reforming','Blending gasoline','Diesel and jet fuel','Delivery and recap','Heat and wastewater','Control room and docks','Bonus solutions','All 47 discussion facts']):
    x=40+267*(i//8);y=488+28*(i%8);txt(x,y,f'{i+2:02}',10,'B',orange);txt(x+27,y,s,11,'B',navy);link(x,y-16,257,24,i+2)
page('One barrel, many journeys','PARTNER GAME    /    ONE DEVICE, A PENCIL AND PAGE 3 PER PAIR')
step(161,1,'Predict   /   5 minutes','Draw a tower. Label the hot bottom and cooler top. Ask where the most volatile parts of crude oil leave. Save the prediction until you reach the tower.')
step(268,2,'Play   /   15 minutes','Choose Explorer. One partner operates while the other sketches the route. Tap the pump five times. Assign different tower products to neighboring pairs. Switch roles at the lab. After one delivery, tap My route to check the stops.')
step(392,3,'Compare   /   5 minutes','Ask two pairs where their routes split. Which unit separated a mixture? Which one changed a molecule? Have students give an example of each.')
step(496,4,'Exit ticket   /   5 minutes','Ask each pair to name the customer and defend a delivery choice with one clue. If time runs short, use Just the Facts to finish the drawing without timed play.')
note(602,'Using shared devices','Progress stays in this browser under the player number. Slots have no passwords. Reset only the selected player. A single delivery completes the lesson. The certificate takes all 16 units. Game limits are teaching examples.',110)
student();routes()
def field(title,items):
    page(title,'FIELD GUIDE    /    TRY IT TOGETHER' if number<13 else 'BONUS GAMES    /    OPEN MAP AND SCROLL PAST THE MAIN UNITS')
    for i,(image,heading,instruction,prompt,answer) in enumerate(items):
        top=137+i*302
        if i:box(40,top-15,530,1,rule)
        picture(image,40,top,129,276)
        txt(190,top+22,heading,16,'H',navy,373)
        y=para(190,top+49,instruction,371,12.2,16)
        y+=12;txt(190,y,'ASK THE PAIR',9,'B',orange)
        y=para(190,y+22,prompt,372,13,17,'B',teal)
        y=para(190,y+10,answer,370,11.7,15.5)
        assert y<top+279,(image,y)
field('Get the oil moving',[
 ('extraction','Fill the tank','Tap the pumpjack three times. Let your partner read the tank before you finish.','How many more taps will fill it?','The tank is 60% full. Each tap adds 20 percentage points, so two more fill it. The rocking beam moves a rod connected to a pump down the well.'),
 ('desalter','Wash the crude','Tap salt and water. Let the black oil pass. Two oil taps send you to cleanup. Skim both slicks, then retry.','Why would you add water to crude oil?','Salt dissolves in the wash water. Water droplets join and settle, taking salt with them. Skimming removes floating oil. What could still be in the water?')])
field('Separate by boiling range',[
 ('distillation','Compare two crudes','In Explorer, compare light crude, heavy crude and a 50/50 blend. Tap a tray to follow its product. In Engineer, match all five draws.','Can you get more naphtha without feeding more oil?','Yes. Try more light crude. One Engineer example uses 750 light and 250 heavy barrels. The five draws are 40 LPG, 250 naphtha, 125 jet, 225 diesel and 360 residue. Together they total 1,000 barrels.'),
 ('vac','Lower the pressure','Choose residue. Tap the air bubbles. When the next tower appears, compare vacuum gas oil and vacuum bottoms.','Can we boil more of the heavy oil without making the heater hotter?','Lowering the pressure lowers the boiling temperature. More oil can vaporize before heat starts breaking its molecules apart.')])
field('Break large molecules apart',[
 ('coker','Delayed coking','Send vacuum bottoms to the coker. Wait for the drum to fill. Tap at different heights or drag to wash out the solid coke. Open the fractionator.','Which material stayed in the drum?','Heat breaks heavy molecules into smaller ones. Vapors flow to the tower. Carbon-rich petroleum coke stays behind in the drum.'),
 ('fcc','Catalytic cracking','Send vacuum gas oil to the FCC. Tap each large orange molecule twice in Explorer or three times in Engineer. Tap the dark catalyst or drag it to the regenerator.','Which material comes back for another trip?','Air burns coke off the catalyst. The hot catalyst returns to the reactor. Small catalyst particles can travel with vapor and end up in the slurry oil at the bottom of the fractionator.')])
field('Follow the sulfur',[
 ('hydrotreating','Find the sulfur atoms','Tap each yellow S. Watch two hydrogen atoms meet it and look for the gas that rises out of the liquid.','Where did the sulfur go?','Hydrogen reacts with sulfur compounds. The sulfur leaves the fuel in hydrogen sulfide gas. Each gas molecule contains two hydrogen atoms and one sulfur atom.'),
 ('sru','Recover elemental sulfur','Choose Sulfur recovery on the map. In practice, select Low, move the air setting to its mark and increase the drain. Tap Ready. Hold the yellow level near halfway.','What does a rising level tell you?','Sulfur is collecting faster than it leaves. The unit turns hydrogen sulfide into elemental sulfur. A steady level means the amounts entering and leaving balance.')])
field('Keep the fuel moving',[
 ('pump-swap','Jet route   /   Switch pumps','Tap Procedure to show the step numbers. Watch the flow indicator as the second pump takes over.','What should stay steady while the pump changes?','The flow to the tower. A spare pump gives the refinery another way to move the liquid when the original pump needs attention.'),
 ('pipe-xray','Diesel route   /   Inspect a pipe','Move the scanner across all three pipes. Tap each weak spot to mark it. Select Pipe Clamp and tap the marks again.','Why scan a pipe if it looks fine?','The wall can become thin from the inside. A scan reveals what your eyes might miss. Compare measurements taken months apart to estimate how quickly the wall is thinning.')])
field('Make gasoline ingredients',[
 ('alky','LPG   /   Alkylation','Tap bubbles to make five alkylate molecules. Tap the dark drops or drag them to Acid Regen. Keep the purity above 80%.','How is this different from cracking?','Cracking splits large molecules. Alkylation joins smaller ones to make a gasoline ingredient that helps raise octane.'),
 ('reformer','Naphtha   /   Reforming','Tap Fire furnace to raise the temperature. Let it cool between taps. Follow the marker and try to finish all three reactions in the green band.','Can changing the shape of a molecule change what it does?','Yes. Carbon atoms can connect in different arrangements. Reforming can raise octane, which helps gasoline resist engine knock.')])
field('Blend a gasoline grade',[
 ('header','Follow the pipes','Choose 87 Summer. Find all five feed tanks and follow the pipes through the blend header and static mixer. Tap a tank to send one part. Recipe shows a starting mix.','Which reading has a minimum? Which has a maximum?','For this order, octane must reach at least 87. Vapor pressure must stay at or below 9 psi. Check both limits before sending a sample.'),
 ('gasoline','Test the ten-part blend','Try one part naphtha, one butane, three reformate and five FCC gasoline. Check the readings and tap Send to Lab. Pass a second grade to move on.','How close did this blend come to its limits?','At 87.3 octane and 8.9 psi it passes by 0.3 octane points and 0.1 psi. For 93 Summer try one butane, three reformate, four alkylate and two FCC gasoline. What fraction is alkylate?')])
field('Decide whether fuel passes',[
 ('ulsd','Diesel   /   A small dose','Hold Dose to pour. Release, then tap to finish in the green band. Check all three additives before Lab Check. Lubricity is always present. The other two can change.','What does a teaspoon look like in this tank?','The tank holds 1,000 liters, or one million milliliters. A 5 mL teaspoon is five parts per million by volume. A 300 ppm dose would take 60 teaspoons.'),
 ('jetfuel','Jet fuel   /   Release or reject','Wait for the certificate of analysis. Read all five rows. Choose Release batch only if every result passes. Otherwise choose Reject to slop.','What single reading could stop this shipment?','Compare each result with its own limit. For example, a flash point of 90°F falls 10°F below a 100°F minimum. One failure is enough. Your batch may fail a different test or pass all five.')])
field('Deliver to the customer',[
 ('logistics','Read the order','Find a clue in the customer’s message. Tap a vehicle or pipeline and confirm your choice. Engineer also shows how much each vehicle carries.','Why choose a truck over a larger rail car?','A truck can reach a customer by road. A rail car needs tracks. A river suggests a barge, an ocean suggests a tanker and continuous flow suggests a pipeline.'),
 ('delivery','Compare your routes','Tap My route on the completion screen. Check the three stops on your worksheet. Compare them with a pair that delivered a different fuel.','Could the same vehicle deliver both products?','Yes. The products need different tests, but both customers could have road access. Stop after one delivery for this lesson. After all 16 units, View certificate opens the name and print controls.')])
field('Save heat and clean water',[
 ('heat','Heat recovery','Tap a hot source and a blue user, or drag a hose between them. Try Oil with Crude, then Oil with Water. Use Test loops or Hint. Tap Finish when satisfied.','Why can Oil send more heat to Water?','Oil starts at 260°F. Crude starts at 180°F and Water at 80°F. Keeping 20°F between streams leaves a larger useful temperature difference with Water.'),
 ('water','Wastewater','Tap a lit neighbor or drag the bacteria. Eat all the oil without crossing your trail. Reach an oxygen bubble before you run out. Then connect both filters.','What can pass through the filters?','Particles can get caught. Dissolved salt can pass through. The bacteria and filters do different jobs. Compare this with skimming floating oil in the desalter.')])
field('Respond to a change',[
 ('diagram','Control room','Tap P1 on the equipment diagram. Select Acknowledge. Use the plus or minus buttons to move the setpoint by 10. Wait for the reading to settle, then tap Check.','Does acknowledging the alarm fix the problem?','It tells the team you saw it. The setpoint is the target. The reading tells you what is happening now. Both must settle together in the 40–60 band.'),
 ('dock','Dock scheduling','Select a ship and a start time or drag it to a slot. Each box is half a day. Stay inside the dates shown. Check the plan, then rebook after fog changes the arrival.','Can a small ship hold up a much larger one?','Yes. Ruby needs four boxes in a row. Pearl only needs one, but a single booking in the middle can break that four-box opening. Tap a booked ship to move it.')])
page('Bonus answer key','TEACHER NOTES    /    LET PAIRS EXPLAIN THEIR FIRST ATTEMPT')
for y,heading,s in [
 (158,'Heat recovery','Send residue to feed, oil to water and diesel to crude. Explorer gets 60 of 60 MMBtu/h. In Engineer, add gas oil to wash for 74 of 78. Gas oil supplies 14 of the 18 needed by wash. Over eight hours, 74 × 8 gives 592 million Btu recovered.'),
 (298,'Wastewater','Explorer starts at the upper left. Move right, down, right, up, right, down twice and left three times. In Engineer, move down twice, right, up twice, right, down three times, right and up three times. Route water right across the top row and left across the next. Engineer adds a third row going right. Use both filters.'),
 (465,'Control room','Lower P1 cooler outlet temperature, then raise P2 tank level. In Engineer, raise P3 flow as well. Wait until the blue reading meets the target before checking.'),
 (586,'Dock scheduling','Mint takes Monday. Start Ruby on Tuesday morning for two days. Book Pearl on Thursday morning and, in Engineer, Gold that afternoon. After fog, move Pearl to Tuesday morning and start Ruby Tuesday afternoon through Thursday morning.')]:
    txt(40,y,heading,16,'H',teal);para(40,y+24,s,380 if y>=465 else 526,12.1,17)
picture('control',437,432,137,292)
for i,title in enumerate(['From the well to the tower','Heavy oil and sulfur removal','Conversion and blending','Diesel additives','Fuel stability and jet tests','Smoke point and gasoline grades','Gasoline and delivery','Moving fuel to customers']):
    page(title,'JUST THE FACTS    /    READ THE BOLD LINE FIRST, THEN EXPLORE THE DETAILS')
    y=149
    for j,item in enumerate(facts[i*6:i*6+6]):
        txt(40,y,f'{i*6+j+1:02}',11,'B',orange)
        y=para(70,y,item['brief'],498,11.5,14,'B',navy)
        y=para(70,y+2,item['detail'],498,11.3,14.6)+19
    print('facts',number,y)
    assert y<755
finish()
begin(worksheet,'Trace your fuel','Student worksheet');student();finish()
def artpage(i,activity):
    names=['tower','blend','pumps']
    name=names[i]
    title=['Where does each drop go?','Make a gasoline blend','Which pump is running?'][i]
    page(title,['DISTILLATION','BLENDING','RELIABILITY'][i]+'    /    COLOR AND TRACE')
    picture(name,46,120,520,526 if activity else 603)
    if activity:
        q=['Use one color for vapor and another for liquid. Which products leave near the cooler top? What makes them easier to vaporize?',
           'Give each ingredient its own color. Trace it to the tank. What two properties would you check before sending gasoline to a station?',
           'Circle the pump that is shaking. Trace a path through the other pump. What should stay steady during the switch?'][i]
        para(43,678,q,524,12.4,17,'B',navy)
begin(colorfile,'Refinery coloring book','Coloring book')
for i in [1,0,2]:artpage(i,False)
finish()
begin(pack,'Refinery STEM activity pack','STEM activity pack')
page('One barrel, two journeys','STEM ACTIVITY PACK    /    AGES 5–12')
picture('tower',40,142,243,361)
txt(309,170,'Where are you headed?',17,'H',navy)
para(309,205,'A plane is waiting for jet fuel. A truck stop needs diesel. Both fuels can start as crude oil in the same barrel.',248,14,20)
para(309,327,'Follow the pipes, meet the pumps and decide how to keep the fuel moving when fog delays a barge.',248,14,20)
note(543,'Choose a starting point','Color a picture on pages 3–5. Match words to jobs on page 6. Compare two fuel blends on page 7. Draw your own delivery on page 8.',95)
txt(41,682,'Taylor Bloomquist   /   Fueling Curiosity: The ABCs of Refining',12,'B',teal)
page('Pick a ten-minute activity','FOR TEACHERS AND FAMILIES    /    PRINT ONLY THE PAGES YOU NEED')
step(163,1,'Ages 5 and up   /   Color and trace','Print one picture from pages 3–5. Ask a child to trace a pipe with a finger before coloring it. Ask where the liquid might go next.')
step(287,2,'Ages 8 and up   /   Match the words','Print page 6. Read each clue aloud. Partners can point to the matching equipment on the coloring sheets or draw their own examples.')
step(415,3,'Ages 8–12   /   Make a decision','Print page 7 or 8. Give partners a few minutes to decide what to do. Ask one person to explain their choice and the other to give a reason.')
note(537,'Already printed the coloring book?','Use those pictures instead of pages 3–5. You can do every activity without a device. A separate teacher key covers the game worksheet and this pack.',102)
txt(41,681,'Open the teacher key  →',13,'B',teal);link(38,658,250,36,key)
for i in range(3):artpage(i,True)
page('Match the word to the job','VOCABULARY    /    WRITE ONE LETTER BESIDE EACH CLUE')
para(40,150,'Crude oil is a mixture. A refinery separates it into parts and changes some of those parts to make products people use.',526)
for i,word in enumerate(['Pump','Distillation tower','Jet fuel','Diesel','Blending','Engineer']):
    x=40+i%2*267;y=197+i//2*43
    box(x,y,253,34,pale,6);txt(x+10,y+22,chr(65+i),12,'B',teal);txt(x+38,y+22,word,12,'B',navy)
for i,clue in enumerate(['I help a plane fly and must stay liquid in very cold air.','I separate a mixture by differences in boiling range.','I use science and math to solve problems.','I move liquid through pipes.','I power many trucks, buses and trains.','I combine ingredients to meet a product’s requirements.']):
    y=371+i*44;txt(40,y,str(i+1)+'   ____',12,'B',teal);txt(110,y,clue,12)
note(637,'Ask a partner','Which two clues describe equipment? Point to each piece on the coloring pages and explain what would change if it stopped working.',85)
page('Which blend can leave?','FUEL LAB    /    READ BOTH LIMITS')
para(40,151,'A station ordered 87 Summer gasoline. In this game, octane must be at least 87 and vapor pressure must be at most 9.0 psi. A blend must pass both checks.',522,13,18)
for i,row in enumerate([['Blend','Octane','Pressure (psi)','Send or hold?'],['A','87.3','8.9','____________'],['B','86.8','8.5','____________'],['C','88.1','9.3','____________']]):
    y=204+47*i
    box(40,y,528,46,navy if not i else pale if i%2 else '#F5F8FA',3)
    for x,s in zip([54,146,279,431],row):txt(x,y+28,s,12,'B',white if not i else ink)
step(439,1,'Defend your choice','Circle any result outside the limit. Which blend has the highest octane? Why might the station still have to wait?')
lines(81,521,479,2)
step(601,2,'Try the exact limits','A fourth blend has 87.0 octane and 9.0 psi vapor pressure. Can it leave? Explain what “at least” and “at most” tell you.')
lines(81,683,479,2)
page('Draw a delivery','ROUTE CHALLENGE    /    10 MINUTES')
step(160,1,'Pick one customer','Circle the airport or the truck stop. Draw a vehicle that uses the fuel your customer needs.')
for x,t in [(82,'Airport'),(325,'Truck stop')]:
    box(x,220,226,90,pale,7);txt(x+12,244,t,12,'B',teal)
step(362,2,'Trace the fuel','Draw arrows from a well to a refinery and then to your customer. Label one change that happens inside the refinery.')
for x,t in [(82,'Well'),(257,'Refinery'),(435,'Customer')]:txt(x,467,t,13,'B',navy)
lines(82,528,477,2)
step(604,3,'The barge is late','Fog delays a barge carrying crude oil. What could the refinery use while it waits? What happens if the fog lasts another day?')
lines(82,686,477,2)
finish()
begin(key,'Teacher key for the game and STEM pack','Teacher key')
routes()
page('STEM activity pack answers','TEACHER KEY    /    ACCEPT OTHER ANSWERS WITH GOOD REASONS')
for y,h,s in [
 (155,'Pages 3–5   /   Read the pictures','Components that vaporize more easily tend to travel higher in the tower. Blenders check octane and vapor pressure. In the pump picture, the vibrating pump is on the left. A second pump can keep flow steady during a switch.'),
 (295,'Page 6   /   Vocabulary','1 C   Jet fuel      •      2 B   Distillation tower      •      3 F   Engineer'),
 (415,'Page 7   /   Check both limits','Send A. Hold B because octane is 0.2 below the minimum. Hold C because pressure is 0.3 psi too high, despite its higher octane. The fourth blend meets both limits exactly.'),
 (550,'Page 8   /   The delayed barge','An airport needs jet fuel for planes. A truck stop needs diesel for trucks. Crude travels from the well to the refinery, where the tower separates it by boiling range. A truck can deliver either product by road. Stored crude can cover a delay. If supplies run low, the refinery may need another shipment or a lower processing rate.')]:
    txt(40,y,h,15,'H',teal);para(40,y+24,s,524,12,17)
para(40,342,'4 A   Pump      •      5 E   Diesel      •      6 D   Blending')
finish()

# Fail before replacing any reviewed download.
def compact(s):
    return ''.join(s.split()).translate(str.maketrans('₂₃₄','234'))
for file,count in [(guide,24),(pack,8),(worksheet,1),(key,2),(colorfile,3)]:
    with fitz.open(root/file) as doc:
        assert len(doc)==count
        for p in doc:
            assert tuple(p.rect)==(0,0,612,792)
            assert all(p.rect.contains(fitz.Rect(w[:4])) for w in p.get_text('words'))
            for l in p.get_links():
                assert (l['kind']==1 and 0<=l['page']<count) or (l['kind']==4 and 1<=int(l['page'])<=count) or l.get('uri','').startswith(base),l
        if file==guide:
            assert (root/file).stat().st_size<2_000_000
            assert sum(len(p.get_images()) for p in doc)==24
            text=compact(''.join(p.get_text() for p in list(doc)[16:]))
            for fact in facts:
                for field in ['brief','detail']:
                    assert compact(fact[field]) in text, fact
        if file in [pack,colorfile]:
            images={doc.extract_image(im[0])['image'] for p in doc for im in p.get_images()}
            assert set(source)==images
        print(file,count,'pages verified')
