const fs = require('fs');
try {
  const res = await fetch('https://docs.shelby.xyz/sdks/react/guides/dapp-example');
  const text = await res.text();
  const mainMatch = text.match(/<main[^>]*>([\s\S]*?)<\/main>/);
  let content = mainMatch ? mainMatch[1] : text;
  content = content.replace(/<[^>]+>/g, ' ');
  content = content.replace(/\s+/g, ' ');
  fs.writeFileSync('/app/applet/temp.txt', content);
  console.log("Success");
} catch(e) {
  console.error(e);
}
