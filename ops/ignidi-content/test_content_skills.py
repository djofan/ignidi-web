from contextlib import nullcontext
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import content_skills as skills


def fixture(folder):
    data = {'schema':1, 'category':'ignidi', 'skills':[]}
    bodies = {}
    for name in skills.NAMES:
        repo = 'blader/humanizer' if name == 'humanizer' else 'coreyhaines31/marketingskills'
        prefix = '' if name == 'humanizer' else 'skills/'+name+'/'
        files = {'SKILL.md':f'---\nname: {name}\ndescription: Editorial test\n---\nDraft only.\n'}
        if name == 'social':
            files['references/platforms.md'] = 'Reference text, no executable.\n'
        bodies[name] = files
        data['skills'].append({'name':name, 'repository':repo, 'revision':'a'*40, 'path':prefix,
            'url':f'https://raw.githubusercontent.com/{repo}/{"a"*40}/{prefix}SKILL.md',
            'files':{path:hashlib.sha256(text.encode()).hexdigest() for path,text in files.items()}})
    lock = Path(folder)/'sources.json'
    lock.write_text(json.dumps(data), encoding='utf-8')
    return lock, data, bodies


class ContentSkillsTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.root = Path(self.temp.name)
        self.state, self.home = self.root/'state', self.root/'hermes'
        self.state.mkdir()
        self.lock, self.data, self.bodies = fixture(self.root)
        self.calls = []
        self.guard = patch.object(skills,'installation_lock',return_value=nullcontext())
        self.guard.start()
        self.quiet = patch('content_skills.print',create=True)
        self.quiet.start()

    def tearDown(self):
        self.guard.stop()
        self.quiet.stop()
        self.temp.cleanup()

    def place(self, name):
        root = self.home/'skills/ignidi'/name
        for rel,body in self.bodies[name].items():
            path = root/rel
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(body, encoding='utf-8', newline='')

    def run_cli(self, args, **kwargs):
        self.calls.append(args)
        if args[-1] == '--help':
            return subprocess.CompletedProcess(args,0,'--category --yes','')
        entry = next(e for e in self.data['skills'] if e['url'] == args[3])
        self.place(entry['name'])
        return subprocess.CompletedProcess(args,0)

    def install(self):
        return skills.install(self.state,self.home,'hermes',lock_path=self.lock)

    def status(self, require=False):
        return skills.status(self.state,self.home,require=require,lock_path=self.lock)

    def test_pinned_markdown_only_production_manifest(self):
        data, _ = skills.manifest()
        self.assertEqual(len(data['skills']),4)
        self.assertEqual(sum(len(e['files']) for e in data['skills']),17)
        for entry in data['skills']:
            self.assertIn(entry['revision'],entry['url'])
            self.assertNotIn('/main/',entry['url'])
            self.assertTrue(all(path.endswith('.md') for path in entry['files']))

    def test_installs_exactly_four_through_native_scan_without_force(self):
        with patch.object(skills.subprocess,'run',side_effect=self.run_cli):
            result = self.install()
        self.assertTrue(result['ready'])
        self.assertEqual(result['skills'],['ignidi/'+name for name in skills.NAMES])
        commands = [c for c in self.calls if c[-1] != '--help']
        self.assertEqual(len(commands),4)
        self.assertTrue(all(c[:3] == ['hermes','skills','install'] for c in commands))
        self.assertTrue(all(c[-3:] == ['--category','ignidi','--yes'] for c in commands))
        self.assertFalse(any('--force' in c for c in self.calls))
        self.assertFalse(result['published'])

    def test_repeat_install_reuses_verified_files(self):
        with patch.object(skills.subprocess,'run',side_effect=self.run_cli):
            first = self.install()
            self.assertEqual(first,self.install())
        self.assertEqual(len([c for c in self.calls if c[-1] != '--help']),4)

    def test_legacy_no_receipt_keeps_old_job_usable(self):
        self.assertFalse(self.status()['configured'])
        with self.assertRaisesRegex(ValueError,'belum diaktifkan'):
            self.status(require=True)

    def test_unknown_existing_destination_not_overwritten(self):
        self.place('social')
        with patch.object(skills.subprocess,'run') as call, self.assertRaisesRegex(ValueError,'tanpa catatan'):
            self.install()
        call.assert_not_called()
        self.assertIsNone(skills.read_receipt(self.state))

    def test_partial_failure_cannot_enable_workflow_and_retry_preserves_first(self):
        def fail(args, **kwargs):
            if args[-1] != '--help' and '/content-strategy/' in args[3]:
                self.calls.append(args)
                return subprocess.CompletedProcess(args,1)
            return self.run_cli(args, **kwargs)
        with patch.object(skills.subprocess,'run',side_effect=fail), self.assertRaisesRegex(ValueError,'menolak/gagal'):
            self.install()
        self.assertEqual(skills.read_receipt(self.state)['status'],'installing')
        with self.assertRaises(ValueError):
            self.status(require=True)
        self.calls.clear()
        with patch.object(skills.subprocess,'run',side_effect=self.run_cli):
            self.assertTrue(self.install()['ready'])
        self.assertEqual(len([c for c in self.calls if c[-1] != '--help']),3)

    def test_exit_zero_without_files_is_not_success(self):
        with patch.object(skills.subprocess,'run',return_value=subprocess.CompletedProcess([],0,'--category --yes','')):
            with self.assertRaisesRegex(ValueError,'belum terpasang'):
                self.install()
        with self.assertRaises(ValueError):
            self.status(require=True)

    def test_missing_support_or_changed_file_blocks_check(self):
        with patch.object(skills.subprocess,'run',side_effect=self.run_cli):
            self.install()
        file = self.home/'skills/ignidi/social/references/platforms.md'
        file.write_text('Changed content',encoding='utf-8')
        with self.assertRaisesRegex(ValueError,'berbeda'):
            self.status(require=True)
        file.unlink()
        with self.assertRaisesRegex(ValueError,'belum lengkap'):
            self.status(require=True)

    def test_unexpected_executable_blocks_check(self):
        with patch.object(skills.subprocess,'run',side_effect=self.run_cli):
            self.install()
        (self.home/'skills/ignidi/social/run.py').write_text('not executed',encoding='utf-8')
        with self.assertRaises(ValueError):
            self.status(require=True)

    def test_manifest_cannot_escape_paths_or_use_floating_source(self):
        self.data['skills'][0]['files']['../escape.md'] = 'a'*64
        self.lock.write_text(json.dumps(self.data),encoding='utf-8')
        with self.assertRaises(ValueError):
            skills.manifest(self.lock)
        del self.data['skills'][0]['files']['../escape.md']
        self.data['skills'][0]['revision'] = 'main'
        self.lock.write_text(json.dumps(self.data),encoding='utf-8')
        with self.assertRaises(ValueError):
            skills.manifest(self.lock)

    def test_changed_manifest_not_silently_reinstalled(self):
        with patch.object(skills.subprocess,'run',side_effect=self.run_cli):
            self.install()
        self.lock.write_text(self.lock.read_text()+'\n',encoding='utf-8')
        with patch.object(skills.subprocess,'run') as call, self.assertRaisesRegex(ValueError,'Manifest berbeda'):
            self.install()
        call.assert_not_called()


if __name__ == '__main__':
    unittest.main()
