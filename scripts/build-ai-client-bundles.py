"""Build credential-free draft integration bundles; never install or publish."""
import argparse
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'integrations' / 'roadtag'

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', type=Path, default=ROOT / 'output' / 'client-bundles')
    parser.add_argument('--schema-dir', type=Path)
    args = parser.parse_args()
    manifests = {name: json.loads((SOURCE / name).read_text()) for name in ['plugin.json', 'mcp.json']}
    schema_status = 'not_run'
    if args.schema_dir:
        import jsonschema
        for name, schema_name in [('plugin.json', 'plugin.schema.json'), ('mcp.json', 'mcp.schema.json')]:
            schema = json.loads((args.schema_dir / schema_name).read_text())
            jsonschema.validators.validator_for(schema)(schema).validate(manifests[name])
        schema_status = 'passed'
    assert manifests['mcp.json']['mcpServers']['roadtag']['url'] == 'https://roadtag.org/api/mcp-chatgpt'
    assert manifests['plugin.json']['extensions']['com.openai']['onboardingSkill'] == './skills/report-obstacle/SKILL.md'
    args.output.mkdir(parents=True, exist_ok=True)
    common = ['README.md', 'acceptance.json', 'skills/report-obstacle/SKILL.md']
    artifacts = []
    for platform, files in [('dots', ['plugin.json', 'mcp.json', *common]),
                            ('muse', ['muse-submission-draft.json', *common])]:
        target = args.output / f'roadtag-{platform}-draft.zip'
        with ZipFile(target, 'w', compression=ZIP_DEFLATED) as archive:
            for name in files:
                archive.writestr(name, (SOURCE / name).read_bytes())
            if platform == 'dots':
                archive.writestr('assets/logo.png', (ROOT / 'public' / 'brand-mark.png').read_bytes())
        with ZipFile(target) as archive:
            assert archive.testzip() is None
            if platform == 'dots':
                interface = manifests['plugin.json']['extensions']['com.openai']['interface']
                for name in ['logo', 'composerIcon']:
                    assert interface[name].removeprefix('./') in archive.namelist()
        artifacts.append(str(target))
    print(json.dumps({'status': 'drafts_built', 'officialCoreSchema': schema_status,
                      'platformAuthSetup': 'pending', 'nativeAcceptance': 'not_run',
                      'submitted': False, 'artifacts': artifacts}))

if __name__ == '__main__':
    main()
