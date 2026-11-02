import { gel, SHIPPING_GEL } from "./format";
import type { Lang } from "./i18n";
import { shop } from "./shop";

// The help and legal pages: Shipping & returns, Size guide, Contact, Privacy, Terms.
// Each page is a list of blocks so both languages share one layout.

export type Block =
  | { h: string }
  | { p: string }
  | { list: string[] }
  | { table: { caption: string; head: string[]; rows: string[][] } };

export type InfoPage = { title: string; lead: string; updated?: string; blocks: Block[] };

export const infoSlugs = ["shipping", "size-guide", "contact", "privacy", "terms"] as const;
export type InfoSlug = (typeof infoSlugs)[number];
export const isInfoSlug = (s: string): s is InfoSlug => infoSlugs.includes(s as InfoSlug);

const UPDATED = { ka: "განახლდა: 2 ნოემბერი 2026", en: "Last updated: 2 November 2026" };

// Grip sizes: inches, millimetres around the handle, and the shop's label
const grips = [
  ["L1", "4 1/8″", "104–105"],
  ["L2", "4 1/4″", "107–108"],
  ["L3", "4 3/8″", "110–111"],
  ["L4", "4 1/2″", "113–114"],
];

// Shoe sizes the shop stocks, with the usual conversions (EU · UK · US · foot length)
export const shoeSizes = {
  Men: [
    ["40", "6", "7", "25"], ["40.5", "6.5", "7.5", "25.5"], ["41", "7", "8", "26"], ["42", "7.5", "8.5", "26.5"],
    ["42.5", "8", "9", "27"], ["43", "8.5", "9.5", "27.5"], ["44", "9", "10", "28"], ["44.5", "9.5", "10.5", "28.5"],
    ["45", "10", "11", "29"], ["46", "11", "12", "30"], ["47", "11.5", "12.5", "30.5"],
  ],
  Women: [
    ["36", "3", "5.5", "22.5"], ["36.5", "3.5", "6", "23"], ["37.5", "4", "6.5", "23.5"], ["38", "4.5", "7", "24"],
    ["38.5", "5", "7.5", "24.5"], ["39", "5.5", "8", "25"], ["40", "6", "8.5", "25.5"], ["40.5", "6.5", "9", "26"],
    ["41", "7", "9.5", "26.5"], ["42", "7.5", "10", "27"],
  ],
};

export function infoPage(slug: InfoSlug, lang: Lang): InfoPage {
  const ship = gel(SHIPPING_GEL, lang);
  const ka = lang === "ka";

  switch (slug) {
    case "shipping":
      return ka
        ? {
            title: "მიწოდება და დაბრუნება",
            lead: `ვაწვდით მთელ საქართველოში. მიწოდება ყველა შეკვეთაზე ერთნაირია — ${ship}.`,
            blocks: [
              { h: "მიწოდება" },
              { list: [
                `მიწოდების ფასი ყველა შეკვეთაზე: ${ship}.`,
                "სამუშაო დღეს 15:00-მდე გაკეთებულ შეკვეთას ვაგზავნით მეორე სამუშაო დღეს.",
                "თბილისში მიწოდებას სჭირდება 1–2 სამუშაო დღე, დანარჩენ საქართველოში — 2–4 სამუშაო დღე.",
                "ჩოგნებს ვჭიმავთ შეკვეთით, ამიტომ ჩოგნიანი შეკვეთა შეიძლება ერთი დღით გვიან გაიგზავნოს.",
              ] },
              { h: "დაბრუნება" },
              { p: "ონლაინ შეძენილ ნივთზე უარის თქმა შეგიძლია მიღებიდან 14 დღის განმავლობაში, მიზეზის მითითების გარეშე. მოგვწერე ელფოსტაზე ან დაგვირეკე, შემდეგ კი ნივთი 7 დღეში გამოგვიგზავნე." },
              { list: [
                "ნივთი უნდა იყოს გამოუყენებელი, ორიგინალ შეფუთვაში და ეტიკეტებით.",
                "ფულს ვაბრუნებთ 14 დღის განმავლობაში იმავე გზით, რომლითაც გადაიხადე.",
                "უკან გამოგზავნის ხარჯი შენზეა, თუ ნივთი დაზიანებული ან არასწორი არ არის.",
                "შენი დაჭიმულობით დაჭიმული ჩოგანი ბრუნდება, მაგრამ სიმებისა და დაჭიმვის ღირებულება არ ბრუნდება.",
              ] },
              { h: "დაზიანებული ან არასწორი ნივთი" },
              { p: "თუ ნივთი დაზიანებული მოვიდა ან სხვა გამოგიგზავნეთ, მოგვწერე 14 დღეში. გამოცვლას ან თანხის დაბრუნებას ჩვენ ვფარავთ, მიწოდების ჩათვლით." },
            ],
          }
        : {
            title: "Shipping & returns",
            lead: `We deliver across Georgia. Delivery is the same on every order: ${ship}.`,
            blocks: [
              { h: "Delivery" },
              { list: [
                `Delivery on every order: ${ship}.`,
                "Order before 15:00 on a working day and we dispatch it the next working day.",
                "Delivery takes 1–2 working days in Tbilisi and 2–4 working days to the rest of Georgia.",
                "Rackets are strung to order, so an order with a racket can leave a day later.",
              ] },
              { h: "Returns" },
              { p: "You can cancel anything you bought online within 14 days of receiving it, without giving a reason. Email or call us, then send the item back within 7 days." },
              { list: [
                "Items must be unused, in their original packaging and with their tags.",
                "We refund you within 14 days, the same way you paid.",
                "Sending it back is at your cost, unless the item is faulty or not what you ordered.",
                "A racket strung to your tension can be returned, but the string and stringing aren't refunded.",
              ] },
              { h: "Faulty or wrong items" },
              { p: "If something arrives damaged or isn't what you ordered, tell us within 14 days. We cover the exchange or refund, delivery included." },
            ],
          };

    case "size-guide":
      return ka
        ? {
            title: "ზომების გზამკვლევი",
            lead: "როგორ შეარჩიო ჩოგნის სახელურის და ფეხსაცმლის ზომა.",
            blocks: [
              { h: "ჩოგნის სახელური" },
              { p: "გაზომე ხელი, რომლითაც თამაშობ: ხელისგულის შუა ხაზიდან არათითის წვერომდე. მიღებული სიგრძე დაახლოებით სახელურის ზომაა. თუ ორ ზომას შორის ხარ, აირჩიე უფრო პატარა — სახელურს სახვევით ყოველთვის გაზრდი." },
              { table: { caption: "ჩოგნის სახელურის ზომები", head: ["ზომა", "ინჩი", "გარშემოწერილობა, მმ"], rows: grips } },
              { h: "ფეხსაცმელი" },
              { p: "საღამოს, წინდით, გაზომე ფეხის სიგრძე ქუსლიდან ყველაზე გრძელი თითის წვერომდე და აირჩიე ზომა სიგრძის მიხედვით. ბრენდების ზომები ოდნავ განსხვავდება — თუ ორ ზომას შორის ხარ, აირჩიე უფრო დიდი." },
              { table: { caption: "მამაკაცის ფეხსაცმელი", head: ["EU", "UK", "US", "ფეხის სიგრძე, სმ"], rows: shoeSizes.Men } },
              { table: { caption: "ქალის ფეხსაცმელი", head: ["EU", "UK", "US", "ფეხის სიგრძე, სმ"], rows: shoeSizes.Women } },
            ],
          }
        : {
            title: "Size guide",
            lead: "How to choose a racket grip and a shoe size.",
            blocks: [
              { h: "Racket grip" },
              { p: "Measure your playing hand from the middle crease of your palm to the tip of your ring finger. That length is roughly your grip size. Between two sizes, take the smaller one: you can always build a grip up with an overgrip." },
              { table: { caption: "Racket grip sizes", head: ["Size", "Inches", "Around the handle, mm"], rows: grips } },
              { h: "Shoes" },
              { p: "In the evening, wearing a sock, measure your foot from the heel to the tip of your longest toe and pick the size by foot length. Brands fit slightly differently: between two sizes, take the larger one." },
              { table: { caption: "Men's shoes", head: ["EU", "UK", "US", "Foot length, cm"], rows: shoeSizes.Men } },
              { table: { caption: "Women's shoes", head: ["EU", "UK", "US", "Foot length, cm"], rows: shoeSizes.Women } },
            ],
          };

    case "contact":
      return ka
        ? {
            title: "კონტაქტი",
            lead: "კითხვა შეკვეთაზე, ზომაზე ან დაჭიმვაზე? მოგვწერე ან დაგვირეკე.",
            blocks: [
              { table: { caption: "როგორ დაგვიკავშირდე", head: ["", ""], rows: [["ელფოსტა", shop.email], ["ტელეფონი", shop.phone], ["სამუშაო საათები", shop.hours.ka], ["მისამართი", shop.address.ka]] } },
              { p: "ელფოსტაზე ვპასუხობთ ერთი სამუშაო დღის განმავლობაში. შეკვეთის შესახებ წერისას მიუთითე შეკვეთის ნომერი." },
            ],
          }
        : {
            title: "Contact us",
            lead: "A question about an order, a size or stringing? Email or call us.",
            blocks: [
              { table: { caption: "How to reach us", head: ["", ""], rows: [["Email", shop.email], ["Phone", shop.phone], ["Hours", shop.hours.en], ["Address", shop.address.en]] } },
              { p: "We answer emails within one working day. If it's about an order, please include your order number." },
            ],
          };

    case "privacy":
      return ka
        ? {
            title: "კონფიდენციალურობა",
            lead: "რა მონაცემებს ვინახავთ და რატომ.",
            updated: UPDATED.ka,
            blocks: [
              { h: "ვინ ვართ" },
              { p: `მაღაზიას მართავს ${shop.legalName} (ს/ნ ${shop.idNumber}), ${shop.address.ka}. კითხვები პირად მონაცემებზე: ${shop.email}.` },
              { h: "რას ვინახავთ" },
              { list: [
                "შეკვეთისთვის: სახელი, მისამართი, ტელეფონი, ელფოსტა და შეძენილი ნივთები — შეკვეთის შესასრულებლად და კანონით მოთხოვნილი ვადით.",
                "სიახლეების გამოწერისას: მხოლოდ ელფოსტა, სანამ არ გააუქმებ გამოწერას.",
                "შენს ბრაუზერში (არა ჩვენთან): კალათა და ღია/მუქი რეჟიმის არჩევანი. ეს მონაცემები შენს მოწყობილობაზე რჩება.",
              ] },
              { h: "ვის ვუზიარებთ" },
              { p: "მონაცემებს არ ვყიდით. ვუზიარებთ მხოლოდ მათ, ვინც შეკვეთას ასრულებს: მიწოდების სამსახურს და გადახდის პროვაიდერს." },
              { h: "შენი უფლებები" },
              { p: "შეგიძლია მოითხოვო შენი მონაცემების ნახვა, გასწორება ან წაშლა — მოგვწერე ელფოსტაზე. საჩივრის შემთხვევაში შეგიძლია მიმართო პერსონალურ მონაცემთა დაცვის სამსახურს." },
            ],
          }
        : {
            title: "Privacy",
            lead: "What we keep about you, and why.",
            updated: UPDATED.en,
            blocks: [
              { h: "Who we are" },
              { p: `The shop is run by ${shop.legalName} (ID ${shop.idNumber}), ${shop.address.en}. Questions about your data: ${shop.email}.` },
              { h: "What we keep" },
              { list: [
                "When you order: your name, address, phone, email and what you bought, to deliver the order and for as long as the law requires.",
                "If you subscribe to news: only your email, until you unsubscribe.",
                "In your browser (not with us): your cart and your light/dark mode choice. These stay on your device.",
              ] },
              { h: "Who we share it with" },
              { p: "We never sell your data. We share it only with the people who complete your order: the delivery service and the payment provider." },
              { h: "Your rights" },
              { p: "You can ask to see, correct or delete your data by emailing us. You can also complain to Georgia's Personal Data Protection Service." },
            ],
          };

    case "terms":
      return ka
        ? {
            title: "წესები და პირობები",
            lead: "პირობები, რომლითაც ვყიდით.",
            updated: UPDATED.ka,
            blocks: [
              { h: "შეკვეთა" },
              { p: "შეკვეთა დადასტურებულად ითვლება, როცა ელფოსტით დადასტურებას მიიღებ. თუ ნივთი მარაგში აღარ არის, დაგიკავშირდებით და თანხას სრულად დაგიბრუნებთ." },
              { h: "ფასები" },
              { p: `ფასები ლარშია და დღგ-ს შეიცავს. მიწოდება ყველა შეკვეთაზე ${ship}. ფასი, რომელიც შეკვეთისას ჩანს, ის არის, რასაც გადაიხდი.` },
              { h: "დაჭიმვა" },
              { p: "ჩოგნებს ვჭიმავთ შენ მიერ არჩეული სიმითა და დაჭიმულობით. დაჭიმვის შემდეგ ჩოგანი ბრუნდება, მაგრამ სიმებისა და დაჭიმვის ღირებულება არ ბრუნდება." },
              { h: "დაბრუნება და გარანტია" },
              { p: "დაბრუნების წესები იხილე გვერდზე „მიწოდება და დაბრუნება“. მწარმოებლის ქარხნული დეფექტი ფარდება კანონით დადგენილი ვადით." },
              { h: "კონტაქტი" },
              { p: `${shop.legalName}, ${shop.address.ka}, ${shop.email}.` },
            ],
          }
        : {
            title: "Terms",
            lead: "The terms we sell on.",
            updated: UPDATED.en,
            blocks: [
              { h: "Orders" },
              { p: "Your order is confirmed when you receive our confirmation email. If an item turns out to be out of stock, we contact you and refund it in full." },
              { h: "Prices" },
              { p: `Prices are in Georgian lari and include VAT. Delivery on every order is ${ship}. The price you see when you order is the price you pay.` },
              { h: "Stringing" },
              { p: "Rackets are strung with the string and tension you choose. A strung racket can be returned, but the string and stringing aren't refunded." },
              { h: "Returns and warranty" },
              { p: "See Shipping & returns for how returns work. Manufacturing faults are covered for the period the law sets." },
              { h: "Contact" },
              { p: `${shop.legalName}, ${shop.address.en}, ${shop.email}.` },
            ],
          };
  }
}
