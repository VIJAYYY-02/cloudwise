// Fixed values from the CloudWise assessment brief — keep in one place.
export const SYSTEM = Object.freeze({
  rollNo: "2500320101315",
  studentName: "Vijay Singh Rajput",
  problem: 2,
  targetUtilisation: 0.70,
  minimumInstances: 1,
  scaleUpDelayHours: 1,
  hoursPerMonth: 720,
  daysPerMonth: 30
});

export const RATE_CARD = Object.freeze({
  iaas: [
    { name: "IaaS Small", hourly: 4, capacity: 100, vcpu: 2, ram: 4 },
    { name: "IaaS Medium", hourly: 8, capacity: 200, vcpu: 4, ram: 8 },
    { name: "IaaS Large", hourly: 16, capacity: 400, vcpu: 8, ram: 16 }
  ],
  reservedDiscount: 0.40,
  paas: { name: "PaaS instance", hourly: 6, capacity: 150 },
  saas: { name: "SaaS subscription", monthlyPerUser: 150 },
  onPrem: { serverOneTime: 240000, amortisationMonths: 36, monthlyUpkeep: 3000, capacity: 400 },
  storagePerGbMonth: 2,
  transferPerGb: 5
});

export const TEMPLATES = {
  "College ERP": [12,10,9,8,8,12,25,45,65,75,80,85,78,72,68,70,82,95,100,88,65,45,28,18],
  "Food delivery": [8,5,4,3,3,5,12,20,28,32,30,35,45,55,62,68,78,95,100,92,70,45,25,14],
  "Learning portal": [10,8,7,6,8,15,28,48,70,85,90,82,75,78,88,96,100,92,80,65,48,32,20,14]
};
