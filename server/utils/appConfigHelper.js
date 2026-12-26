import AppConfig from '../models/AppConfig.js';

export async function getOrCreateAppConfig() {
  let config = await AppConfig.findOne({ key: 'default' });
  if (!config) {
    config = await AppConfig.create({ key: 'default' });
  }
  return config;
}

export async function bumpContentVersion() {
  return AppConfig.findOneAndUpdate(
    { key: 'default' },
    { $inc: { contentVersion: 1 }, $setOnInsert: { key: 'default' } },
    { new: true, upsert: true }
  );
}
