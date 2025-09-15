// import { BPF_UPGRADE_LOADER_ID } from '@solana/spl-governance'
import web3, { PublicKey, TransactionInstruction } from '@solana/web3.js'
import bs58 from 'bs58';
import { secret_key } from './sec';

export async function createSetUpgradeAuthority(
  programId: PublicKey,
  upgradeAuthority: PublicKey,
  newUpgradeAuthority: PublicKey
) {
  const bpfUpgradableLoaderId = new PublicKey('BPFLoaderUpgradeab1e11111111111111111111111');

  const [programDataAddress] = PublicKey.findProgramAddressSync(
    [programId.toBuffer()],
    bpfUpgradableLoaderId
  )

  const keys = [
    {
      pubkey: programDataAddress,
      isWritable: true,
      isSigner: false,
    },
    {
      pubkey: upgradeAuthority,
      isWritable: false,
      isSigner: true,
    },
    {
      pubkey: newUpgradeAuthority,
      isWritable: false,
      isSigner: false,
    },
  ]

  return new TransactionInstruction({
    keys,
    programId: bpfUpgradableLoaderId,
    data: Buffer.from([4, 0, 0, 0]), // SetAuthority instruction bincode
  })
}

async function main() {
  const fromKeypair = web3.Keypair.fromSecretKey(bs58.decode(secret_key));
  const connection = new web3.Connection('https://mainnet.helius-rpc.com/?api-key=xxx');
  const tx = new web3.Transaction();

  const programId = new web3.PublicKey('xxx');
  const upgradeAuthority = new web3.PublicKey('xxx');
  const newupgradeAuthority = new web3.PublicKey('xxx');
  const ix = await createSetUpgradeAuthority(programId, upgradeAuthority, newupgradeAuthority);
  tx.add(ix);

  tx.feePayer = fromKeypair.publicKey;
  tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
  tx.sign(fromKeypair);
  const txId = await connection.sendRawTransaction(tx.serialize());
  console.log(txId);
}

main()