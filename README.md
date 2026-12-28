# Incident Atlas

[Try the demo](https://jayantsinghbisht.vercel.app/projects/incident-atlas/) · [Portfolio](https://jayantsinghbisht.vercel.app/)

Trace errors across releases, application logs and database events. All timestamps are UTC.

## Run and verify

Use Node 22 or later. No packages or provider credentials are required.

```sh
npm test
npm start
# From another shell
curl -s http://127.0.0.1:3000/api/incident-atlas -H 'Content-Type: application/json' -d @fixture.json
```

Open http://127.0.0.1:3000. The browser runs the same pure function as the HTTP service. Editing a fixture does not send it to a server. The optional POST endpoint accepts the JSON shape in fixture.json and returns an independent calculation. It has no accounts or shared database. Only submit synthetic inputs. The hosted endpoint is /api/incident-atlas on the portfolio domain.

## Investigation exercise

The first checkout timeout occurs at 10:01 UTC. A checkout deployment precedes it by three minutes and a database warning by one. A newer catalog deployment is deliberately unrelated. Narrow the window to two minutes, then try the no-rollback fixture. Export the resulting handoff.

Events are individual observations from one UTC day. Request counts use only ok and error rows. The first error starts the incident and the next rollback starts the observation period after it. Same-minute changes cannot establish precedence. Without request IDs for every event the tool cannot deduplicate repeated deliveries. This is temporal correlation, with no automated remediation or causal claim.
