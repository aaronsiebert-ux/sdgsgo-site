// SDG SGO contact page: if opened from a state directory "Inquire" link (?state=<slug>),
// add a short state line to the message. Runs only in the browser: no network calls, nothing stored or sent.
(function () {
  var STATES = {
    "alabama": "Alabama", "alaska": "Alaska", "arizona": "Arizona", "arkansas": "Arkansas", "california": "California",
    "colorado": "Colorado", "connecticut": "Connecticut", "delaware": "Delaware", "district-of-columbia": "District of Columbia",
    "florida": "Florida", "georgia": "Georgia", "hawaii": "Hawaii", "idaho": "Idaho", "illinois": "Illinois", "indiana": "Indiana",
    "iowa": "Iowa", "kansas": "Kansas", "kentucky": "Kentucky", "maine": "Maine", "maryland": "Maryland", "massachusetts": "Massachusetts",
    "michigan": "Michigan", "minnesota": "Minnesota", "mississippi": "Mississippi", "missouri": "Missouri", "montana": "Montana",
    "nebraska": "Nebraska", "nevada": "Nevada", "new-hampshire": "New Hampshire", "new-jersey": "New Jersey", "new-mexico": "New Mexico",
    "new-york": "New York", "north-carolina": "North Carolina", "north-dakota": "North Dakota", "ohio": "Ohio", "oklahoma": "Oklahoma",
    "oregon": "Oregon", "pennsylvania": "Pennsylvania", "rhode-island": "Rhode Island", "south-carolina": "South Carolina",
    "south-dakota": "South Dakota", "tennessee": "Tennessee", "texas": "Texas", "utah": "Utah", "vermont": "Vermont",
    "virginia": "Virginia", "washington": "Washington", "west-virginia": "West Virginia", "wisconsin": "Wisconsin", "wyoming": "Wyoming"
  };
  var params;
  try { params = new URLSearchParams(location.search); } catch (e) { return; }
  var slug = (params.get('state') || '').toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(STATES, slug)) return;
  var msg = document.getElementById('message');
  var form = document.getElementById('contact-form');
  if (!msg || !form || msg.value.trim() !== '') return;
  msg.value = 'State: ' + STATES[slug] + '\n\n';
  try { msg.setSelectionRange(msg.value.length, msg.value.length); } catch (e) {}
})();
