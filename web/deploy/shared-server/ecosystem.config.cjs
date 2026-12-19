// How PM2 runs the site. Started by common.sh, which sets STEM_BASE and STEM_PORT.
const base = process.env.STEM_BASE

module.exports = {
  apps: [
    {
      name: 'stem-chemicals',
      cwd: `${base}/current`,
      script: `${base}/current/server.js`,
      // Its own Node, so it neither depends on nor changes the one the other sites use
      interpreter: `${base}/bin/node`,
      node_args: `--env-file=${base}/shared/.env --no-deprecation --max-old-space-size=1024`,
      // Only Nginx on this server can reach it
      env: { NODE_ENV: 'production', HOSTNAME: '127.0.0.1', PORT: process.env.STEM_PORT, RUN_MIGRATIONS: 'true' },
      max_memory_restart: '1400M',
      exp_backoff_restart_delay: 1000,
    },
  ],
}
