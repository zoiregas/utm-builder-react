// generate-countries-csv.js

// run: node generate-countries-csv.js

import fs from "fs";

// ✅ Business-defined subregion → country arrays
// (Paste your arrays exactly as shown in your message)
const regions = {
  apac: ["Bhutan", "Christmas Island", "Cocos (Keeling) Islands", "French Southern Territories", "Heard Island And Mcdonald Islands", "Iran, Islamic Republic Of", "Kiribati", "Mongolia", "Nauru", "Niue", "Norfolk Island", "Pitcairn", "Tokelau", "Tonga", "Tuvalu", "Wallis And Futuna"],
  africa: ["Angola", "Benin", "Botswana", "Bouvet Island", "Burkina Faso", "Burundi", "Cameroon", "Cape Verde", "Central African Republic", "Chad", "Comoros", "Congo", "Congo, The Democratic Republic Of The", "Cote D'Ivoire", "Djibouti", "Equatorial Guinea", "Eritrea", "Eswatini", "Ethiopia", "Gabon", "Gambia", "Ghana", "Guinea", "Guinea-Bissau", "Kenya", "Lesotho", "Liberia", "Madagascar", "Malawi", "Mali", "Mauritania", "Mauritius", "Mayotte", "Mozambique", "Namibia", "Niger", "Nigeria", "Palestine, State Of", "Reunion", "Rwanda", "Saint Helena, Ascension And Tristan Da Cunha", "Sao Tome And Principe", "Senegal", "Seychelles", "Sierra Leone", "Somalia", "South Africa", "South Sudan", "Sudan", "Syrian Arab Republic", "Tanzania, United Republic Of", "Togo", "Uganda", "Western Sahara", "Zambia", "Zimbabwe"],
  andean: ["Colombia", "Ecuador", "Venezuela"],
  asia: ["Asia"],
  australasia: ["American Samoa", "Antarctica", "Australia", "Cook Islands", "Fiji", "French Polynesia", "Guam", "Marshall Islands", "Micronesia", "New Caledonia", "New Zealand", "Northern Mariana Islands", "Other Asia", "Palau", "Papua New Guinea", "Samoa", "Solomon Islands", "Vanuatu"],
  brazil: ["Brazil"],
  caribbean: ["Anguilla", "Antigua And Barbuda", "Aruba", "Bahamas", "Barbados", "Bermuda", "Bonaire Sint Eustatius And Saba", "Cayman Islands", "Cuba", "Curacao", "Dominica", "Dominican Republic", "French Guiana", "Grenada", "Guadeloupe", "Guyana", "Haiti", "Jamaica", "Martinique", "Montserrat", "Puerto Rico", "Saint Barthelemy", "Saint Lucia", "Saint Maarten", "Saint Martin", "Saint Vincent And The Grenadines", "St. Kitts", "Suriname", "Trinidad And Tobago", "Turks And Caicos Islands", "US Virgin Islands", "Virgin Islands, British"],
  central_america: ["Belize", "Costa Rica", "El Salvador", "Guatemala", "Honduras", "Nicaragua", "Panama"],
  china: ["China", "Hong Kong", "Macau", "Taiwan"],
  europe: ["Andorra", "Albania", "Armenia", "Austria", "Azerbaijan", "Belarus", "Belgium", "Bosnia And Herzegovina", "Bulgaria", "Croatia", "Cyprus", "Czech Republic", "Denmark", "Estonia", "Europe", "Faroe Islands", "Finland", "France", "Georgia", "Germany", "Gibraltar", "Greece", "Greenland", "Guernsey", "Holy See", "Hungary", "Iceland", "Ireland", "Isle Of Man", "Israel", "Italy", "Jersey", "Kazakhstan", "Kyrgyzstan", "Liechtenstein", "Luxembourg", "Latvia", "Lithuania", "Montenegro", "Macedonia", "Malta", "Moldova", "Monaco", "Netherlands", "Norway", "Other Eastern Europe", "Other Western Europe", "Poland", "Portugal", "Romania", "Russia", "San Marino", "Svalbard And Jan Mayen", "Serbia", "Slovakia", "Slovenia", "Spain", "Sweden", "Switzerland", "Tajikistan", "Turkey", "Turkmenistan", "Uk", "Ukraine", "Uzbekistan", "Åland Islands"],
  india: ["Bangladesh", "British Indian Ocean Territory", "India", "Maldives", "Nepal", "Sri Lanka"],
  japan: ["Japan"],
  korea: ["Korea Democratic Peoples Republic Of North", "Korea Republic Of South Korea"],
  latin_america: ["Latin America"],
  mena: ["Afghanistan", "Algeria", "Bahrain", "Egypt", "Iraq", "Jordan", "Kuwait", "Lebanon", "Libya", "Morocco", "Oman", "Other Africa", "Other Middle East", "Other Middle East And No Africa", "Pakistan", "Qatar", "Saudi Arabia", "Tunisia", "United Arab Emirates", "Yemen"],
  mexico: ["Mexico"],
  north_asean: ["Cambodia", "Lao Peoples Democratic Republic", "Myanmar", "Philippines", "Thailand", "Timor-Leste", "Vietnam"],
  north_america: ["Canada", "United States Of America"],
  other_latin_america: ["Other Caribbean", "Other Latin America", "Saint Pierre And Miquelon"],
  south_asean: ["Brunei Darussalam", "Indonesia", "Malaysia", "Singapore"],
  southern_cone: ["Argentina", "Bolivia", "Chile", "Falkland Islands Malvinas", "Paraguay", "Peru", "South Georgia And The South Sandwich Islands", "Uruguay"]
};

// ✅ Normalize a country name → snake_case
function normalize(name) {
  return name
    .toLowerCase()
    .replace(/['(),.-]/g, "")
    .replace(/\s+/g, "_")
    .normalize("NFKD")
    .replace(/[^\x00-\x7F]/g, ""); // remove non-ASCII (e.g., Å → A)
}

let csv = "normalized,original,sub_region\n";

// ✅ Build CSV rows
for (const [subregion, countries] of Object.entries(regions)) {
  countries.forEach((country) => {
    csv += `${normalize(country)},${country},${subregion}\n`;
  });
}

// ✅ Ensure folder exists
fs.mkdirSync("./public/data", { recursive: true });

// ✅ Write CSV
fs.writeFileSync("./public/data/countries.csv", csv, "utf8");

console.log("✅ CSV generated:", process.cwd() + "\\public\\data\\countries.csv");

// ✅ Write CSV
fs.writeFileSync("./public/data/countries.csv", csv, "utf8");
console.log("✅ countries.csv generated!");