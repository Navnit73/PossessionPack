import json, time, urllib.parse, urllib.request, ssl, sys
CTX=ssl._create_unverified_context()
UA="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"
SEEDS=[
 "section 8 notice","section 8 notice form 3a","section 8 grounds","form 3a",
 "form 4a","rent increase notice","section 13 notice","renters rights act",
 "renters rights act information sheet","written statement of terms","possession notice",
 "eviction notice","rent arrears","serving section 8 notice","certificate of service",
 "landlord forms","assured periodic tenancy","section 21 notice","section 8 notice template",
 "landlord eviction"
]
MODS=[""," template"," free"," software"," checker"," guide"," how to"," cost"," validity"," deadline"," pdf"," form"]
def sug(q):
    u=("https://suggestqueries.google.com/complete/search?client=firefox&hl=en-GB&gl=uk&q="
       +urllib.parse.quote(q))
    try:
        r=urllib.request.Request(u,headers={"User-Agent":UA})
        with urllib.request.urlopen(r,timeout=10,context=CTX) as x:
            return json.loads(x.read().decode("utf-8","ignore"))[1]
    except Exception:
        return []
out={}
for s in SEEDS:
    out[s]={}
    for m in MODS:
        out[s][m or "(base)"]=sug(s+m)
        sys.stderr.write("."); sys.stderr.flush()
        time.sleep(0.45)
json.dump(out,open("research/autocomplete.json","w"),indent=1)
print("\ndone",len(SEEDS)*len(MODS))
