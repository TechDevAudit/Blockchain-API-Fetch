// routes/ApiTest.js
const express = require('express');
const { ethers } = require('ethers');
require('dotenv').config();

const router = express.Router();

// WETH (Sepolia Testnet)
const SEPOLIA_WETH = '0x5f207d42F869fd1c71d7f0f81a2A67Fc20FF7323'; // update if different

// Minimal ERC20 ABI with decimals and totalSupply
const ERC20_ABI = [
  "function totalSupply() view returns (uint256)",
  "function decimals() view returns (uint8)"
];

const rpcUrl = process.env.SEPOLIA_RPC_URL;
if (!rpcUrl) {
  console.warn('Warning: SEPOLIA_RPC_URL is not set. /api/contract/weth requests will fail without a provider URL.');
}
const provider = new ethers.JsonRpcProvider(rpcUrl);

router.get('/weth', async (req, res) => {
  try {
    const contract = new ethers.Contract(SEPOLIA_WETH, ERC20_ABI, provider);

    // fetch decimals and totalSupply concurrently
    const [totalSupply, decimals] = await Promise.all([
      contract.totalSupply(),
      contract.decimals()
    ]);

    const formatted = ethers.formatUnits(totalSupply, decimals);

    console.log('WETH Contract Data Fetched Successfully:');
    console.log('----------------------------------------');
    console.log(`Total Supply: ${formatted}`);
    console.log('----------------------------------------\n');

    return res.json({
      message: 'WETH contract data fetched successfully',
      totalSupply: formatted,
    });

  } catch (err) {
    console.error('Error fetching WETH contract data:', err);
    // include error message for easier debugging (remove or sanitize in production)
    return res.status(500).json({ error: 'Failed to fetch WETH contract data', details: err.message });
  }
});

module.exports = router;
