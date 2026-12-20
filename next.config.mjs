import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const projectDirectory = process.cwd();
const localOutputRoot = path.join(os.tmpdir(), 'Studywise', 'AI-CHATBOT');
const outputTarget = path.join(localOutputRoot, 'next-output');
const outputLink = path.join(projectDirectory, '.next-local');
const modulesLink = path.join(localOutputRoot, 'node_modules');

fs.mkdirSync(outputTarget, { recursive: true });

function ensureJunction(linkPath, targetPath) {
  try {
    const existing = fs.lstatSync(linkPath);
    if (!existing.isSymbolicLink()) {
      throw new Error(`${linkPath} exists and is not the expected local junction.`);
    }
    const existingTarget = path.resolve(fs.realpathSync(linkPath)).toLowerCase();
    const expectedTarget = path.resolve(targetPath).toLowerCase();
    if (existingTarget !== expectedTarget) {
      throw new Error(`${linkPath} points to an unexpected location: ${existingTarget}`);
    }
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') {
      fs.symlinkSync(targetPath, linkPath, 'junction');
    } else {
      throw error;
    }
  }
}

ensureJunction(outputLink, outputTarget);
ensureJunction(modulesLink, path.join(projectDirectory, 'node_modules'));

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  distDir: '.next-local',
};

export default nextConfig;
