/* The five ranks, in English. Same line format as ../ranks.js, but ranks are separated by "/". Up to 13 characters each. */
"use strict";
Object.assign(RANKS, `
backend frontend mobile aieng embedded devops chipfw|Junior/Mid-level/Senior/Staff/Principal
chipdesign chipdevice chippi chiptd chipprocess chipequip chiptest chippkg chipqa chipinfra mecheng|Associate/Engineer/Senior/Staff/Fellow
chipcs|Trainee/Field Tech/Field Lead/Site Manager/Director
chipplan|Assistant/Planner/Senior/Manager/Director
pm|Associate PM/PM/Senior PM/Group PM/CPO
marketer|Intern/Coordinator/Manager/Director/CMO
hr|Assistant/Coordinator/Manager/Director/Chief of HR
account|Clerk/Accountant/Senior/Controller/CFO
sales|Cold Caller/Account Exec/Top Seller/Sales Manager/VP of Sales
trade|Assistant/Coordinator/Specialist/Manager/Director
assistant|Temp/Admin/Senior Admin/Office Manager/Runs the Place
md|Assistant/Junior Buyer/Buyer/Senior Buyer/Head Buyer
data|Junior/Analyst/Senior/Lead/Chief Data
security|Junior/Analyst/Senior/Manager/CISO
gamedev|Junior/Mid-level/Senior/Lead/Director
helpdesk|Tier 1/Tier 2/Tier 3/IT Manager/CIO
qa|Tester/QA Analyst/Senior QA/QA Lead/Head of QA
callcenter|Trainee/Agent/Team Lead/Supervisor/Director
realtor|Assistant/Agent/Broker/Top Producer/Billboard Face
banker|Trainee/Teller/Banker/Manager/Branch Manager
insurance|Rookie/Agent/Senior Agent/Agency Lead/Agency Owner
tax|Seasonal/Associate/Senior/Manager/Partner
designer designgraphic designproduct designmotion|Intern/Junior/Senior/Lead/Creative Dir.
designfashion|Coffee Runner/Assistant/Designer/Head Designer/Creative Dir.
webtoon|Doodler/First Post/Serialized/Fan Favorite/Movie Deal
writer|Aspiring/Published/Second Print/Bestseller/Assigned Reads
youtuber|Mom Subscribed/1,000 Subs/Silver Button/Gold Button/Diamond
video|Runner/Assistant/Editor/Director/Showrunner
photo|Assistant/Second Shooter/Photographer/Magazine/Museum Wall
musician|Garage Band/Open Mic/Debut Album/Sold Out/Stadium Tour
actor|Extra/Under Five/Supporting/Lead/Oscar Winner
reporter|Intern/Reporter/Senior/Editor/Editor-in-Chief
interior|Assistant/Junior/Designer/Senior/Principal
architect|Intern/Designer/Architect/Partner/Starchitect
doctor|Intern/Resident/Attending/Dept. Chair/Chief
dentist|New Grad/Associate/Dentist/Practice Owner/Three Offices
nurse nurseer nurseicu nurseor|New Grad/Staff Nurse/Charge Nurse/Nurse Manager/Chief Nurse
nurseclinic|New Hire/Nurse/Senior Nurse/Lead Nurse/Clinic Manager
pharmacist|Intern/Staff/Senior/Manager/Town Legend
physio|New Grad/Therapist/Senior/Clinic Lead/Clinic Owner
vet|Intern/Associate Vet/Senior Vet/Partner/Hospital Owner
caregiver|Trainee/Aide/Senior Aide/Team Lead/Honorary Kid
hygienist|New Grad/Hygienist/Senior/Lead/Floss Prophet
counselor|Intern/Associate/Licensed/Supervisor/Clinic Director
teacher teacherelem teacherspecial|Student Teach/New Teacher/Tenured/Dept. Head/Principal
teacherhealth|Substitute/School Nurse/Senior Nurse/District Lead/Hall of Fame
kinder|Helper/Assistant/Teacher/Lead Teacher/Director
tutor|Homework Help/Tutor/Senior Tutor/Star Tutor/Waitlisted
professor|Adjunct/Assistant/Associate/Full Prof/Dean
student|Freshman/Sophomore/Junior/Senior/Super Senior
trainer|Trainee/Trainer/Senior/Head Coach/Gym Owner
civil civiloffice civiltax|Clerk/Specialist/Supervisor/Manager/Director
civiledu|Clerk/Specialist/Office Manager/Business Mgr/Superintendent
postman|Substitute/Carrier/Route Owner/Supervisor/Postmaster
prison|Cadet/Officer/Sergeant/Captain/Warden
police|Cadet/Officer/Sergeant/Captain/Chief
fire|Probie/Firefighter/Lieutenant/Captain/Fire Chief
soldier|Private/Corporal/Sergeant/Sgt. Major/General
lawyer|Law Clerk/Associate/Senior/Partner/Name on Door
social|Trainee/Caseworker/Senior/Supervisor/Director
librarian|Page/Assistant/Librarian/Head Librarian/Director
hair|Sweeper/Assistant/Stylist/Master Stylist/Salon Owner
beauty|Trainee/Artist/Senior Artist/Celebrity MUA/Studio Owner
store|Part-timer/Cashier/Shift Lead/Store Manager/Franchise Owner
shopsales|Seasonal/Associate/Key Holder/Manager/Regional
flight|Reserve/Attendant/Lead/Purser/Chief Purser
hotel|Bellhop/Front Desk/Concierge/Manager/General Mgr
florist|Ribbon Cutter/Assistant/Florist/Senior/Shop Owner
cook|Dishwasher/Line Cook/Sous Chef/Head Chef/Michelin Star
barista|Trainee/Barista/Shift Lead/Manager/Roaster
baker|Flour Hauler/Dough Hand/Baker/Head Baker/Master Baker
server|Host/Server/Head Server/Floor Manager/Owner
restaurant|First Week/Local Spot/Line Outside/On TV/Institution
cleaner|Rookie/Polisher/Stain Hunter/Supervisor/Manager
guard|Rookie/Guard/Shift Lead/Supervisor/Head Security
delivery|Rookie/Regular/Alley Expert/Green Light/Speed Legend
courier|Helper/Driver/Ace/Team Lead/Depot Owner
bus|Trainee/Local Route/City Route/Express/Million Miles
truck|Pickup/Box Truck/Flatbed/18-Wheeler/Road Train
pilot|Student Pilot/First Officer/Senior FO/Captain/Chief Pilot
electrician|Helper/Apprentice/Journeyman/Master/Contractor
builder|Laborer/Apprentice/Journeyman/Foreman/Superintendent
mechanic|Lube Tech/Mechanic/Senior/Master Tech/Shop Owner
factory|Operator/Line Lead/Supervisor/Plant Manager/VP Operations
civileng|Junior/Site Engineer/Project Eng./Project Mgr/Site Director
farmer|Window Basil/Backyard/Tractor Owner/Barn Owner/County Champ
fisher|Seasick/Deckhand/First Mate/Captain/Fleet Owner
warehouse|Temp/Associate/Forklift Cert/Shift Lead/Site Manager
lab|Intern/Technician/Scientist/Senior/Lab Director
ceo|Garage/Seed Round/Series A/Unicorn/IPO Bell
homemaker|Burnt Toast/Leftover Chef/Laundry Zen/Super Parent/Family CEO
jobseeker|Day One/Resume Read/First Round/Final Round/First Day
trader|Newbie/Bagholder/Diamond Hands/In Profit/Whale
athlete|Tryouts/Bench/Starter/All-Star/Gold Medal
clergy|Student/New Guide/Guide/Elder/Beacon
onlineseller|First Order/100 Orders/Top Seller/Own Warehouse/Household Name
`.trim().split("\n").reduce((o, l) => { const [ids, r] = l.split("|"); ids.split(" ").forEach(i => { o[i] = r.split("/"); }); return o; }, {}));
RANKS_ANY.splice(0, 5, "Newbie", "Skilled", "Ace", "Veteran", "Master");
