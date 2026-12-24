# Contributing

Thank you for contributing to the BakaSU documentation.

## Documentation translations

- The English documentation in `docs/en/` is the source language. Changes to English content can be submitted through a GitHub pull request.
- All documentation translations other than English are managed through Hosted Weblate:
  <https://hosted.weblate.org/projects/bakasu/>
- Please do not submit pull requests that directly modify translated documentation under `docs/<language>/`. Translations, reviews, and terminology discussions should be handled on Weblate.
- Changes from Weblate are synced back to this repository automatically. Editing translated files directly can cause conflicts with Weblate.

## Simplified Chinese

- The Simplified Chinese documentation in `docs/zh-Hans/` is maintained by the maintainers.
- If changes are needed, please also submit them through Weblate; they will be reviewed there.

## Unofficially supported devices

To add a device to the unofficially supported device list, submit an issue using the corresponding GitHub issue template (device or Oppo device) through the GitHub web interface.

Do not create these issues through the GitHub API. Issues opened via the API do not receive the template label (`add-device` / `add-oppo-device`), so the automated pull request workflow (`issues: labeled`) will not run and the issue will be ignored.

Agents and automation must use the GitHub web issue form instead of the API when submitting a device.

If you are submitting a large number of devices (for example, a batch of devices), you may open a pull request directly instead of creating one issue per device. Update the relevant device list (`docs/repos.json` or `docs/oppo_kernel_action_build.json`) in the pull request.
