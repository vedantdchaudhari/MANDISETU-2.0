import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesContent = fs.readFileSync(path.resolve('firestore.rules'), 'utf8');

test('firestore.rules includes default-deny global safety net and rules_version 2', () => {
  assert.match(rulesContent, /rules_version\s*=\s*'2';/);
  assert.match(rulesContent, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('firestore.rules enforces verified email and ID format guards on all core collections', () => {
  assert.match(rulesContent, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesContent, /function isValidId\(id\)/);
  assert.match(rulesContent, /match \/users\/\{userId\}/);
  assert.match(rulesContent, /match \/fpoPools\/\{poolId\}/);
  assert.match(rulesContent, /match \/transportBookings\/\{bookingId\}/);
  assert.match(rulesContent, /match \/orders\/\{orderId\}/);
  assert.match(rulesContent, /match \/buyerRequirements\/\{reqId\}/);
});

test('firestore.rules enforces terminal state lock on orders and strict list predicates', () => {
  assert.match(rulesContent, /existing\(\)\.status != 'payment_credited'/);
  assert.match(rulesContent, /resource\.data\.farmerUid == request\.auth\.uid/);
});

test('firestore.rules protects new smart farming subcollections and transport reports', () => {
  assert.match(rulesContent, /match \/registeredFarms\/\{farmId\}/);
  assert.match(rulesContent, /match \/soilReports\/\{reportId\}/);
  assert.match(rulesContent, /match \/cropScans\/\{scanId\}/);
  assert.match(rulesContent, /match \/savedSeasonalPlans\/\{planId\}/);
  assert.match(rulesContent, /match \/preferences\/\{prefId\}/);
  assert.match(rulesContent, /match \/transportReports\/\{reportId\}/);
});

test('firestore.rules enforces Buyer Portal, Produce Marketplace, Offers, 9-Stage Orders, and Admin Demo Reset protections', () => {
  assert.match(rulesContent, /match \/registeredBuyers\/\{buyerId\}/);
  assert.match(rulesContent, /match \/produceListings\/\{listingId\}/);
  assert.match(rulesContent, /match \/produceOffers\/\{offerId\}/);
  assert.match(rulesContent, /match \/marketplaceOrders\/\{orderId\}/);
  assert.match(rulesContent, /match \/demoResetLogs\/\{logId\}/);
  assert.match(rulesContent, /existing\(\)\.stage != 'order_completed'/);
  assert.match(rulesContent, /incoming\(\)\.verificationStatus == 'demo_unverified'/);
});


