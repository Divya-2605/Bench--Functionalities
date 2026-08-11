// Inlines the xlsx and html2canvas library builds (installed via npm) into
// TalentOnBench.html, which must stay a single, fully offline HTML file.
// Run after `npm install` or after bumping a library version in package.json.
"use strict";
var fs = require("fs");
var path = require("path");

var FILE = path.join(__dirname, "TalentOnBench.html");
var XLSX_MARKER = "/*! xlsx.js (C) 2013-present SheetJS -- http://sheetjs.com */";
var H2C_MARKER = "* html2canvas 1.4.1";

function readDist(pkg, file) {
  return fs.readFileSync(path.join(__dirname, "node_modules", pkg, "dist", file), "utf8").trim();
}

function replaceXlsx(html) {
  var markerStart = html.indexOf(XLSX_MARKER);
  if (markerStart === -1) throw new Error("Could not find xlsx marker comment in " + FILE);
  var bodyStart = markerStart + XLSX_MARKER.length;
  var bodyEnd = html.indexOf("</script>", bodyStart);
  if (bodyEnd === -1) throw new Error("Could not find closing </script> after xlsx block");

  var dist = readDist("xlsx", "xlsx.full.min.js");
  if (dist.indexOf(XLSX_MARKER) === 0) dist = dist.slice(XLSX_MARKER.length).trim();

  return html.slice(0, bodyStart) + "\n" + dist + "\n" + html.slice(bodyEnd);
}

function replaceTemplateHtml2Canvas(html) {
  var stmtStart = html.indexOf("var TEMPLATE=");
  if (stmtStart === -1) throw new Error("Could not find `var TEMPLATE=` statement");
  var lineEnd = html.indexOf("\n", stmtStart);
  var stmt = html.slice(stmtStart, lineEnd).replace(/\r$/, "");

  var ctx = {};
  // eslint-disable-next-line no-new-func
  new Function("ctx", stmt + "\nctx.TEMPLATE = TEMPLATE;")(ctx);
  var templateHtml = ctx.TEMPLATE;

  var markerIdx = templateHtml.indexOf(H2C_MARKER);
  if (markerIdx === -1) throw new Error("Could not find html2canvas marker inside TEMPLATE");
  var scriptOpen = templateHtml.lastIndexOf("<script>", markerIdx);
  var scriptClose = templateHtml.indexOf("</script>", markerIdx);
  if (scriptOpen === -1 || scriptClose === -1) throw new Error("Could not find script tags around embedded html2canvas");

  var dist = readDist("html2canvas", "html2canvas.min.js");
  var newTemplateHtml =
    templateHtml.slice(0, scriptOpen + "<script>".length) +
    "\n" + dist + "\n" +
    templateHtml.slice(scriptClose);

  // Re-escape for embedding inside the outer <script> tag: JSON.stringify handles
  // quotes/backslashes/newlines; "</" must additionally be broken up so the HTML
  // parser doesn't treat any embedded closing tag (e.g. </script>) as real markup.
  var escaped = JSON.stringify(newTemplateHtml).replace(/<\//g, "<\\/");
  var newStmt = "var TEMPLATE=" + escaped + ";";

  return html.slice(0, stmtStart) + newStmt + html.slice(lineEnd);
}

function build() {
  var html = fs.readFileSync(FILE, "utf8");
  html = replaceXlsx(html);
  html = replaceTemplateHtml2Canvas(html);
  fs.writeFileSync(FILE, html, "utf8");
  console.log("Rebuilt " + FILE + " from node_modules (xlsx + html2canvas).");
}

build();
