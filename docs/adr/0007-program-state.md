# 0007. Keep a separate state for each program

Accepted. The browser previously had one working draft for all programs. A program contained only versions.

A skater entered a Silver program and then planned a Gold program. The category control changed the open draft.
The Silver program then had Gold as its category. Automatic saves also created versions
that the skater did not request. The skater could not see which data were safe.

Give each program its own state and its own category. Store this state beside the versions in `skating-c2-library`.
The optional field `draft` contains a state that differs from the latest version. A new program has a `draft` and no version.
`skating-c2-workspace` continues to contain the state of the open program.

- A change, a switch or a rename stores the state. Only **Save version** creates a version.
- A new program requires an explicit category.
- A category change of a program with elements asks for a copy or a conversion.
- An earlier version can replace unsaved changes only after a decision by the skater.

## Existing data

The format version of the library stays the same. All programs, versions and the trash stay available.
An unnamed draft becomes a program without a version. The conversion does not remove data.

## Rollback

An earlier release cannot read a program without a version. It reports that it cannot read the library and blocks writes.
Thus it does not overwrite the data. After an update to this release, all programs are available again.
