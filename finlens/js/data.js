// data.js — Mock data for Finlens Finance Dashboard

const SEED_TRANSACTIONS = [
  { id:1,  desc:'Monthly Salary',       cat:'Salary',        type:'income',  amount:85000, date:'2026-04-01' },
  { id:2,  desc:'Electricity Bill',     cat:'Utilities',     type:'expense', amount:2200,  date:'2026-04-02' },
  { id:3,  desc:'Myntra Clothes',       cat:'Shopping',      type:'expense', amount:2800,  date:'2026-04-02' },
  { id:4,  desc:'Water Bill',           cat:'Utilities',     type:'expense', amount:340,   date:'2026-04-02' },
  { id:5,  desc:'Swiggy Dinner',        cat:'Food',          type:'expense', amount:780,   date:'2026-04-03' },
  { id:6,  desc:'Freelance Project',    cat:'Freelance',     type:'income',  amount:22000, date:'2026-04-03' },
  { id:7,  desc:'Metro Card Recharge',  cat:'Transport',     type:'expense', amount:500,   date:'2026-04-04' },
  { id:8,  desc:'Zepto Groceries',      cat:'Food',          type:'expense', amount:3200,  date:'2026-04-04' },
  { id:9,  desc:'Amazon Purchase',      cat:'Shopping',      type:'expense', amount:4800,  date:'2026-04-05' },
  { id:10, desc:'Apollo Pharmacy',      cat:'Health',        type:'expense', amount:1100,  date:'2026-04-05' },
  { id:11, desc:'Netflix Subscription', cat:'Entertainment', type:'expense', amount:649,   date:'2026-04-05' },
  { id:12, desc:'PVR Movies',           cat:'Entertainment', type:'expense', amount:900,   date:'2026-04-05' },
  { id:13, desc:'Gym Membership',       cat:'Health',        type:'expense', amount:1500,  date:'2026-04-01' },
  { id:14, desc:'Rapido Ride',          cat:'Transport',     type:'expense', amount:220,   date:'2026-04-06' },
  { id:15, desc:'Zomato Lunch',         cat:'Food',          type:'expense', amount:420,   date:'2026-04-06' },
  { id:16, desc:'IndiaMart Supplies',   cat:'Shopping',      type:'expense', amount:1340,  date:'2026-03-28' },
  { id:17, desc:'Paytm Wallet Top-up',  cat:'Utilities',     type:'income',  amount:5000,  date:'2026-03-25' },
  { id:18, desc:'Cafe Coffee Day',      cat:'Food',          type:'expense', amount:360,   date:'2026-03-22' },
  { id:19, desc:'Ola Cab',              cat:'Transport',     type:'expense', amount:480,   date:'2026-03-20' },
  { id:20, desc:'March Salary',         cat:'Salary',        type:'income',  amount:85000, date:'2026-03-01' },
];

const CHART_MONTHS  = ['Nov','Dec','Jan','Feb','Mar','Apr'];
const CHART_BALANCE = [142000, 155000, 148000, 163000, 171000, 185000];
const CHART_INCOME  = [78000, 82000, 80000, 87000, 92000, 107000];
const CHART_EXPENSE = [62000, 71000, 65000, 74000, 68000, 59209];

const CAT_COLORS = {
  Food:          '#4ECDC4',
  Transport:     '#FFD166',
  Shopping:      '#A78BFA',
  Health:        '#FF6B6B',
  Entertainment: '#F472B6',
  Utilities:     '#60A5FA',
  Salary:        '#34D399',
  Freelance:     '#FB923C',
};
