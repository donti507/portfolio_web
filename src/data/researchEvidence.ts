export const researchEvidence: Record<string,{repo:string;path:string;sha:string;csv:string}> = {
  "budgetaware-hpo": {
    "repo": "BudgetAware-HPO",
    "path": "analysis_output/analysis/output_v2/table1_summary.csv",
    "sha": "1317e9146a4f8cf7dc8f4f9d06777e929530406f",
    "csv": "Method,Trials,Best Acc,Mean Acc,Std,Mean GPU Hours\nRandom Search,480,0.931,0.6126,0.2678,0.144\nBayesian (TPE),328,0.9272,0.82,0.1621,0.077\nHyperband,160,0.9185,0.8442,0.143,0.05\nCMA-ES,32,0.5057,0.4412,0.0204,0.047\n"
  },
  "fly-connectome": {
    "repo": "chessfly",
    "path": "new_study/results/drift_final_numbers.csv",
    "sha": "e6152e46164e729a1b2e06ddbce82c696c449785",
    "csv": "measure,D,lo,hi\ndarkness,0.046487847954277246,0.012664635302103263,0.10315366208558943\nbright cue (jitter floor),0.022769221041502516,0.010686681345481137,0.03498531894109341\ndarkness minus bright,0.02371862691277473,-0.01026447054907563,0.07629298014974967\n"
  },
  "physics-residual-aqa": {
    "repo": "physics-residual-aqa",
    "path": "results/readme_results.csv",
    "sha": "2127dce93592ae3348fadff7305d66d6273ad50f",
    "csv": "model,median_px,p90_px,gross_pct,missed_pct,visible_joint_labels,measured_joint_errors,gross_count,missed_count,head_excluded,phases\r\nvitpose,9.866943843611132,78.9724634662369,14.225941422594142,7.949790794979079,478,440,68,38,True,takeoff;early;peak;rot1;rot2\r\nrtmpose,10.288597644238619,69.90729129601627,12.133891213389122,7.949790794979079,478,440,58,38,True,takeoff;early;peak;rot1;rot2\r\nnsaqa,9.483046828841921,33.986999895562136,8.368200836820083,7.949790794979079,478,440,40,38,True,takeoff;early;peak;rot1;rot2\r\n"
  },
  "cyber-defense-generalization": {
    "repo": "domain-randomized-ippo-cyber-defense",
    "path": "results/paper_table2_single_seed.csv",
    "sha": "77a7b68a4d57c6188f9926379cbf94a8f17902fe",
    "csv": "topology,topology_split,profile,profile_split,baseline_reward,baseline_containment,dr_reward,dr_containment\ntopo_1,seen,aggressive,seen,-153.0,0.0,238.0,1.0\ntopo_1,seen,stealthy,seen,-113.0,0.0,238.0,1.0\ntopo_1,seen,opportunistic,seen,-137.2,0.0,238.0,1.0\ntopo_2,seen,aggressive,seen,218.0,1.0,259.0,1.0\ntopo_2,seen,stealthy,seen,218.0,1.0,259.0,1.0\ntopo_2,seen,opportunistic,seen,218.0,1.0,259.0,1.0\ntopo_3,seen,aggressive,seen,-139.0,0.0,248.0,1.0\ntopo_3,seen,stealthy,seen,-119.0,0.0,248.0,1.0\ntopo_3,seen,opportunistic,seen,-132.2,0.0,248.0,1.0\ntopo_1,seen,cloud_pivot,unseen,-107.0,0.0,-107.0,0.0\ntopo_2,seen,cloud_pivot,unseen,-107.0,0.0,-107.0,0.0\ntopo_3,seen,cloud_pivot,unseen,-107.0,0.0,-107.0,0.0\ntopo_4,unseen,aggressive,seen,-149.0,0.0,238.0,1.0\ntopo_4,unseen,stealthy,seen,-124.0,0.0,238.0,1.0\ntopo_4,unseen,opportunistic,seen,-144.4,0.0,238.0,1.0\ntopo_5,unseen,aggressive,seen,-141.0,0.0,259.0,1.0\ntopo_5,unseen,stealthy,seen,-126.0,0.0,259.0,1.0\ntopo_5,unseen,opportunistic,seen,-140.0,0.0,259.0,1.0\ntopo_4,unseen,cloud_pivot,unseen,-107.0,0.0,-107.0,0.0\ntopo_5,unseen,cloud_pivot,unseen,-107.0,0.0,-107.0,0.0\n"
  }
};
