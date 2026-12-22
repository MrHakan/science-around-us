"""3D shapes of molecules for js/sim/props/nature-molecules.js.

  python3 scripts/assets/molecules.py [--pubchem | --rdkit]

Takes the first 3D conformer of each compound from PubChem (public domain, https://pubchem.ncbi.nlm.nih.gov).
Where PubChem does not answer, RDKit (pip install rdkit) computes the same kind of shape from the structure:
the lowest of 200 conformers in the MMFF94s force field, which is also what PubChem uses. The longest axis is
turned to x, the next to y; coordinates are in ångström with two decimals."""
import json, os, sys, time, urllib.error, urllib.request
import numpy as np

# our name: (PubChem number, SMILES, comment)
WISH = {
    'methanol': (887, 'CO', ''), 'ethanol': (702, 'CCO', ''), 'glycerol': (753, 'OCC(O)CO', ''), 'methanal': (712, 'C=O', 'formaldehyde'), 'propanone': (180, 'CC(=O)C', 'acetone'),
    'ethane': (6324, 'CC', ''), 'propane': (6334, 'CCC', ''), 'butane': (7843, 'CCCC', ''), 'octane': (356, 'CCCCCCCC', ''), 'isooctane': (10907, 'CC(C)CC(C)(C)C', 'the 100 of petrol ratings'),
    'ethene': (6325, 'C=C', ''), 'ethyne': (6326, 'C#C', ''), 'benzene': (241, 'c1ccccc1', ''),
    'aceticAcid': (176, 'CC(=O)O', ''), 'ethylAcetate': (8857, 'CCOC(=O)C', ''), 'lacticAcid': (107689, 'C[C@@H](C(=O)O)O', ''), 'palmiticAcid': (985, 'CCCCCCCCCCCCCCCC(=O)O', 'a fatty acid'), 'oleicAcid': (445639, 'CCCCCCCC/C=C\\CCCCCCCC(=O)O', 'a fatty acid with a bend'),
    'glucose': (64689, 'C([C@@H]1[C@H]([C@@H]([C@H]([C@@H](O1)O)O)O)O)O', 'ring form (beta)'), 'urea': (1176, 'C(=O)(N)N', ''), 'glycine': (750, 'C(C(=O)O)N', ''), 'alanine': (5950, 'C[C@@H](C(=O)O)N', ''),
    'caffeine': (2519, 'CN1C=NC2=C1C(=O)N(C(=O)N2C)C', ''), 'aspirin': (2244, 'CC(=O)OC1=CC=CC=C1C(=O)O', ''), 'vitaminC': (54670067, 'C([C@@H]([C@@H]1C(=C(C(=O)O1)O)O)O)O', ''),
    'HNO3': (944, '[N+](=O)(O)[O-]', ''), 'H2SO4': (1118, 'OS(=O)(=O)O', ''), 'H2O2': (784, 'OO', ''),
}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'js', 'sim', 'props', 'nature-molecules.js')


def pubchem(cid):
    url = f'https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/{cid}/SDF?record_type=3d'
    for wait in (0, 2, 5):
        time.sleep(wait + 0.3)
        try:
            text = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'curl/8'}), timeout=30).read().decode()
        except urllib.error.HTTPError as e:
            if e.code == 503:
                continue
            raise
        lines = text.split('\n'); n, m = int(lines[3][:3]), int(lines[3][3:6])
        atoms = [(l[31:34].strip(), [float(l[i:i + 10]) for i in (0, 10, 20)]) for l in lines[4:4 + n]]
        return atoms, [(int(l[:3]) - 1, int(l[3:6]) - 1, int(l[6:9])) for l in lines[4 + n:4 + n + m]], 'PubChem'
    return None


def rdkit(smiles):
    from rdkit import Chem
    from rdkit.Chem import AllChem
    m = Chem.AddHs(Chem.MolFromSmiles(smiles)); ids = list(AllChem.EmbedMultipleConfs(m, 200, randomSeed=7))
    energy = [e for _, e in AllChem.MMFFOptimizeMoleculeConfs(m, maxIters=4000, mmffVariant='MMFF94s')]
    p = m.GetConformer(ids[int(np.argmin(energy))]).GetPositions(); Chem.Kekulize(m, clearAromaticFlags=True)
    return [(a.GetSymbol(), list(p[a.GetIdx()])) for a in m.GetAtoms()], [(b.GetBeginAtomIdx(), b.GetEndAtomIdx(), int(b.GetBondTypeAsDouble())) for b in m.GetBonds()], 'RDKit'


def line(name, atoms, bonds, note):
    p = np.array([x for _, x in atoms]); p -= p.mean(0)
    _, axes = np.linalg.eigh(p.T @ p); axes = axes[:, ::-1]
    if np.linalg.det(axes) < 0:
        axes[:, 2] *= -1  # turn, never mirror: left- and right-handed molecules differ
    p = np.round(p @ axes, 2) + 0.0
    num = lambda x: f'{x:.2f}'.rstrip('0').rstrip('.').replace('-0.', '-.').lstrip('0') or '0' if abs(x) < 1 else f'{x:.2f}'.rstrip('0').rstrip('.')
    a = ', '.join(f"['{el}', {', '.join(num(v).replace('-.', '-0.') if num(v)[:1] != '.' else '0' + num(v) for v in q)}]" for (el, _), q in zip(atoms, p))
    b = ', '.join(f'[{i}, {j}{f", {o}" if o > 1 else ""}]' for i, j, o in bonds)
    return f"  {name}: {{ atoms: [{a}], bonds: [{b}] }},{f' // {note}' if note else ''}"


rows, source = [], {}
for name, (cid, smiles, note) in WISH.items():
    got = (None if '--rdkit' in sys.argv else pubchem(cid)) or (None if '--pubchem' in sys.argv else rdkit(smiles))
    if not got:
        sys.exit(f'{name}: PubChem does not answer')
    atoms, bonds, where = got; source[name] = where; rows.append(line(name, atoms, bonds, note)); print(name, len(atoms), 'atoms', where)
kinds = sorted(set(source.values()))
where = {'PubChem': 'Shapes: PubChem 3D conformers (public domain).', 'RDKit': 'Shapes: computed with RDKit (lowest conformer, MMFF94s force field).'}
text = ' '.join(where[k] for k in kinds)
open(out, 'w').write(f"// Larger molecules, made by scripts/assets/molecules.py. {text}\n// Atoms [symbol, x, y, z] in ångström, bonds [i, j, order].\nexport default {{\n" + '\n'.join(rows) + '\n};\n')
print(json.dumps(source))
