# Settings Specification

## Purpose

定义设置补丁 CLI 的返回约定。运行入口见[设置组件](../../../navigation.md)。

## Requirements

### Requirement: Update items
The CLI SHALL preserve previous items when the patch omits them and SHALL replace them when a list is supplied. Duplicate handling is unspecified.

#### Scenario: Omitted list
- **WHEN** a caller changes only the label
- **THEN** the previous items remain in the result

#### Scenario: Explicit empty list
- **WHEN** a caller supplies an empty items list
- **THEN** the resulting list is empty

### Requirement: Normalize label
The CLI SHALL trim leading and trailing whitespace from a supplied label.

#### Scenario: Whitespace around a label
- **WHEN** a caller supplies a label with surrounding whitespace
- **THEN** the result contains that label without the surrounding whitespace

### Requirement: Preview result
The CLI SHALL include previewResult when preview is true.

#### Scenario: Preview requested
- **WHEN** a caller sets preview to true
- **THEN** the response contains previewResult
