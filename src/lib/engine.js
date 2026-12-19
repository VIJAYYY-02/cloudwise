import { RATE_CARD, SYSTEM, TEMPLATES } from "./config";

const ceil = Math.ceil;
const money = value => Math.round((value + Number.EPSILON) * 100) / 100;
const safeNumber = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;

export function normaliseWorkload(input = {}) {
  const users = Math.max(1, Math.min(100000, Math.round(safeNumber(input.users, 100))));
  const storageGb = Math.max(0, Math.min(100000, safeNumber(input.storageGb, 100)));
  const dataOutGb = Math.max(0, Math.min(100000, safeNumber(input.dataOutGb, 50)));
  let traffic = Array.isArray(input.traffic) ? input.traffic.slice(0, 24).map(v => Math.max(0, Math.min(100000, safeNumber(v)))) : null;
  if (!traffic || traffic.length !== 24) {
    const template = TEMPLATES[input.template] || TEMPLATES["College ERP"];
    const peak = Math.max(1, safeNumber(input.peakRps, 300));
    traffic = template.map(v => Math.round(v / 100 * peak));
  }
  return {
    name: String(input.name || input.template || "My workload").slice(0, 80),
    users, storageGb, dataOutGb, traffic,
    needsOsControl: Boolean(input.needsOsControl),
    dataOnCampus: Boolean(input.dataOnCampus),
    template: String(input.template || "Custom").slice(0, 40)
  };
}

function recommendation(w) {
  let serviceModel, serviceReason;
  if (w.needsOsControl) {
    serviceModel = "IaaS";
    serviceReason = "OS-level control is required, so virtual machines provide the needed control over the operating system and runtime.";
  } else if (w.users >= 500 || w.storageGb >= 1000) {
    serviceModel = "SaaS";
    serviceReason = "A large user base with no OS-level control requirement favours a ready-to-use application subscription and managed operations.";
  } else {
    serviceModel = "PaaS";
    serviceReason = "The workload needs an application platform without managing operating systems; PaaS reduces infrastructure administration.";
  }
  let deploymentModel, deploymentReason;
  if (w.dataOnCampus && w.users > 300) {
    deploymentModel = "Hybrid";
    deploymentReason = "Keep regulated/on-campus data in the campus environment while using public-cloud elasticity for variable application traffic.";
  } else if (w.dataOnCampus) {
    deploymentModel = "Private";
    deploymentReason = "The data-residency requirement means infrastructure should remain under campus control.";
  } else if (w.users > 500) {
    deploymentModel = "Community";
    deploymentReason = "A shared environment can serve a defined group of institutions or departments with common requirements.";
  } else {
    deploymentModel = "Public";
    deploymentReason = "No campus-only data restriction was selected; a public cloud offers on-demand access and elastic capacity.";
  }
  return { serviceModel, serviceReason, deploymentModel, deploymentReason };
}

function simulateIaas(traffic, option) {
  const capacityAtTarget = option.capacity * SYSTEM.targetUtilisation;
  const required = traffic.map(rps => Math.max(SYSTEM.minimumInstances, ceil(rps / capacityAtTarget)));
  const provisioned = [];
  required.forEach((need, hour) => {
    const priorHourDemand = hour === 0 ? SYSTEM.minimumInstances : required[hour - 1];
    provisioned.push(Math.max(SYSTEM.minimumInstances, Math.min(need, priorHourDemand)));
  });
  const peak = Math.max(...required);
  const fixed = traffic.map(() => peak);
  const breaches = traffic.map((rps, hour) => hour).filter(hour => traffic[hour] > provisioned[hour] * capacityAtTarget);
  const waste = fixed.reduce((sum, n, i) => sum + Math.max(0, n - required[i]), 0);
  const totalFixed = fixed.reduce((a,b)=>a+b,0);
  return { required, provisioned, fixed, peakInstances: peak, wastePercent: totalFixed ? money(waste / totalFixed * 100) : 0, breachHours: breaches, capacityAtTarget };
}

function simulatePaas(traffic) {
  const capacityAtTarget = RATE_CARD.paas.capacity * SYSTEM.targetUtilisation;
  const required = traffic.map(rps => Math.max(1, ceil(rps / capacityAtTarget)));
  const provisioned = [];
  required.forEach((need, hour) => {
    const previous = hour === 0 ? 1 : provisioned[hour - 1];
    provisioned.push(need > previous ? Math.min(need, previous + 1) : Math.max(1, need));
  });
  const peak = Math.max(...required);
  const fixed = traffic.map(() => peak);
  const waste = fixed.reduce((sum,n,i)=>sum + Math.max(0,n-required[i]),0);
  return { required, provisioned, fixed, peakInstances:peak, wastePercent:money(waste/(fixed.reduce((a,b)=>a+b,0)||1)*100), breachHours:traffic.map((_,i)=>i).filter(i=>traffic[i]>provisioned[i]*capacityAtTarget), capacityAtTarget };
}

export function estimate(input) {
  const w = normaliseWorkload(input);
  const rec = recommendation(w);
  const peakRps = Math.max(...w.traffic);
  const selectedVm = RATE_CARD.iaas.find(vm => vm.capacity * SYSTEM.targetUtilisation >= peakRps) || RATE_CARD.iaas[2];
  const sim = simulateIaas(w.traffic, selectedVm);
  const paasSim = simulatePaas(w.traffic);
  const storage = w.storageGb * RATE_CARD.storagePerGbMonth;
  const transfer = w.dataOutGb * RATE_CARD.transferPerGb;
  const onDemandCompute = sim.provisioned.reduce((sum,n)=>sum+n*selectedVm.hourly,0) * 30;
  const reservedCompute = sim.peakInstances * selectedVm.hourly * SYSTEM.hoursPerMonth * (1-RATE_CARD.reservedDiscount);
  const paasCompute = paasSim.provisioned.reduce((sum,n)=>sum+n*RATE_CARD.paas.hourly,0) * 30;
  const saasCompute = w.users * RATE_CARD.saas.monthlyPerUser;
  const onPremCompute = RATE_CARD.onPrem.serverOneTime / RATE_CARD.onPrem.amortisationMonths + RATE_CARD.onPrem.monthlyUpkeep;
  const cost = (compute) => ({ compute:money(compute), storage:money(storage), transfer:money(transfer), total:money(compute+storage+transfer) });
  const options = [
    { id:"ondemand", label:"On-demand IaaS", ...cost(onDemandCompute), note:`${selectedVm.name}; elastic hourly capacity` },
    { id:"reserved", label:"Reserved IaaS", ...cost(reservedCompute), note:`40% discount; ${sim.peakInstances} instances billed for all 720 hours` },
    { id:"paas", label:"PaaS", ...cost(paasCompute), note:"150 req/s per instance; one instance scale-up per hour" },
    { id:"saas", label:"SaaS", ...cost(saasCompute), note:"₹150 per user per month; unlimited stated capacity" },
    { id:"onprem", label:"On-premise", ...cost(onPremCompute), note:"₹2,40,000 amortised over 36 months plus ₹3,000 monthly upkeep" }
  ];
  const fixedPeakCompute = sim.peakInstances * selectedVm.hourly * SYSTEM.hoursPerMonth;
  const saved = Math.max(0, fixedPeakCompute - onDemandCompute);
  let mixedPlan = null;
  for (let base = 1; base <= sim.peakInstances; base++) {
    const reserved = base * selectedVm.hourly * SYSTEM.hoursPerMonth * (1-RATE_CARD.reservedDiscount);
    const onDemand = sim.provisioned.reduce((sum,n)=>sum+Math.max(0,n-base)*selectedVm.hourly,0)*30;
    const candidate = { reservedBaseInstances:base, reservedCompute:money(reserved), onDemandPeakCompute:money(onDemand), totalCompute:money(reserved+onDemand), total:money(reserved+onDemand+storage+transfer) };
    if (!mixedPlan || candidate.total < mixedPlan.total) mixedPlan = candidate;
  }
  const breakEven = [];
  let cloudCumulative = 0;
  for (let month=1; month<=60; month++) {
    cloudCumulative += options[0].total;
    const onPremCumulative = RATE_CARD.onPrem.serverOneTime + month*RATE_CARD.onPrem.monthlyUpkeep;
    breakEven.push({ month, cloud:money(cloudCumulative), onPrem:money(onPremCumulative) });
  }
  const breakEvenMonth = breakEven.find(x=>x.onPrem <= x.cloud)?.month ?? null;
  return {
    workload:w, recommendation:rec, selectedVm, system:{...SYSTEM}, rateCard:RATE_CARD,
    costs:options, simulation:{...sim, paas:paasSim, savedVsFixed:money(saved), fixedPeakCompute:money(fixed), mixedPlan},
    breakEven:{ month:breakEvenMonth, points:breakEven },
    summary:{ peakRps, storage, transfer, users:w.users }
  };
}
