# Self-healing web tests

**Replication package · v1.5.0**  
Kadir Herkiloğlu and Asım Egemen Yılmaz · Ankara University

Can a repaired test pass while a required interaction remains broken? This package separates permission to execute, the product verdict and adoption of a proposed change. It accompanies *An Executable Decision Framework for Self-Healing Web Tests: Design and Analytical Evaluation*.

The v1.5 manuscript uses the v1.4 experimental archive unchanged. The README in this repository supersedes the packaging notes inside the ZIP. The optional extended abstract is separate from the current manuscript abstract.

## Reproduce the study

Download and extract `AUPSE_Replication_v1.4.zip` from this repository, then open a terminal in the directory containing the scripts. Use Node.js 24 (study environment 24.24.0). No npm installation, browser, network or credentials are needed. Use a writable copy because the final command regenerates `attribution.csv`.

```sh
node baseline.cjs
node mutation.cjs
node pilot.cjs
node domains.cjs
node attribution.cjs
```

| Script | Expected outcome | Manuscript |
| --- | --- | --- |
| baseline.cjs | 16 examples and 531,441 evidence combinations | §5.1 |
| mutation.cjs | 40, 43 and 49 detections among 49 behavior-changing mutants | Table 6 |
| pilot.cjs | 96 checkout trials, 72 raw passes, three framework passes | Table 7 |
| domains.cjs | 240 trials across five workflows, 212 raw passes, 15 local and five framework acceptances | Tables 8, 9 and 11 |
| attribution.cjs | 284 paired records, 11 changes from REJECT to HOLD, zero changes in product verdict | Table 10 |

The mutation audit can take several minutes. Its first two output lines summarize all behavior-changing mutants and then distinct behaviors (48, with 39, 42 and 48 detections). The remaining output corresponds to `mutants.csv`.

## Reading the data

The scripts generate synthetic fixtures. No human participant data, production records or real transactions are involved. A raw pass means the test's own assertion succeeded. The policies examine the same runs. Historical script identifiers map to VP1 = P1, VP2 = P2, VP3 = local in the pilot or P4 in the extension, and VP4 = P3.

`attribution.csv` pairs original and revised evidence vectors with their execution, verdict and adoption decisions. Evidence positions follow Table 4 (R B G I W F O A H T L P). The symbols +, x and ? indicate support, contradiction and uncertainty. The candidate index adds 4 for an alternate route, 2 for a different object and 1 for a weak assertion. Zero means unchanged. The post hoc replay changes three pilot and eight extension dispositions. The revision does not infer product failure from fixture labels.

`queries.txt` records the targeted search and pending candidates. Figure1.eps and Figure2.eps contain the decision sequence and the acceptance comparison. The scripts reconstruct the study from its working materials. The mutation audit evaluates decision logic. Field performance remains untested.

## Citation and reuse

Cite the archived version used for replication. See [CITATION.cff](CITATION.cff). Code is available under the [MIT License](LICENSE). The synthetic CSV data are licensed under [CC BY 4.0](DATA-LICENSE.md). These terms do not relicense third-party works mentioned in the search notes.
