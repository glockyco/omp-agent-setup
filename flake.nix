{
  description = "Personal Oh My Pi plugin: release checks and the fleet OpenSpec validator";

  inputs = {
    nixpkgs.url = "github:NixOS/nixpkgs/nixos-26.05";

    # The locked OMP that the release gate installs and observes the plugin with.
    llm-agents.url = "github:numtide/llm-agents.nix";
  };

  outputs =
    {
      self,
      nixpkgs,
      llm-agents,
    }:
    let
      systems = [
        "aarch64-darwin"
        "x86_64-linux"
      ];
      forAllSystems = nixpkgs.lib.genAttrs systems;
    in
    {
      packages = forAllSystems (system: {
        openspec = nixpkgs.legacyPackages.${system}.callPackage ./nix/openspec/package.nix { };
      });

      # Use the same generator as native synchronization, with the Nix CLI.
      apps = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          openspec = self.packages.${system}.openspec;
          sync = pkgs.writeShellApplication {
            name = "sync-openspec-adapters";
            text = ''
              repo="$PWD"
              if [ ! -f "$repo/plugin/package.json" ] || [ ! -f "$repo/openspec/config.yaml" ]; then
                echo "Run this from the repository root." >&2
                exit 1
              fi

              exec ${nixpkgs.lib.getExe pkgs.bun} "$repo/scripts/openspec-adapters.ts" sync ${nixpkgs.lib.getExe openspec}
            '';
          };
        in
        {
          sync-openspec-adapters = {
            type = "app";
            program = nixpkgs.lib.getExe sync;
          };
        }
      );

      # The fleet's OpenSpec artifact check, in one place.
      #
      # Every repository holding an `openspec/` directory consumes this instead
      # of writing the commands itself:
      #
      #   inputs.fleet.url = "github:glockyco/omp-agent-setup";
      #   checks.openspec = fleet.lib.openspecCheck { inherit pkgs; src = ./.; };
      #
      # The CLI is packaged locally from the root manifest's exact development
      # dependency, so updating the OMP flake input cannot change validation.
      # Consumers inherit that package without choosing their own CLI version.
      lib.openspecCheck =
        {
          pkgs,
          src,
          name ? "openspec-artifacts",
        }:
        pkgs.runCommand name
          {
            nativeBuildInputs = [
              (pkgs.callPackage ./nix/openspec/package.nix { })
            ];

            # Only the artifacts. A repository's build outputs stay out of the
            # store, and a commit that touches nothing under `openspec/` reuses
            # this result instead of recomputing it.
            artifacts = nixpkgs.lib.fileset.toSource {
              root = src;
              fileset = src + "/openspec";
            };
          }
          ''
            export CI=1
            export HOME="$TMPDIR/home"
            export OPENSPEC_TELEMETRY=0
            mkdir -p "$HOME"

            # A CLI that no longer offers --archived would still exit zero on
            # the first command, and this check would then pass while proving
            # less than it claims. Fail on the missing flag instead.
            if ! openspec validate --help | grep -q -- --archived; then
              echo "openspec $(openspec --version) has no 'validate --archived'." >&2
              echo "This check cannot verify archived task completion with it." >&2
              exit 1
            fi

            cd "$artifacts"
            openspec validate --all --strict --no-interactive
            openspec validate --archived --strict --no-interactive
            touch "$out"
          '';

      checks = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
          omp = llm-agents.packages.${system}.omp;
          openspec = self.packages.${system}.openspec;
        in
        {
          # Installs the candidate release with OMP's real plugin manager into a
          # disposable profile, observes what a fresh session loads, runs the
          # behavior tests against the installed cache, and exercises the
          # negative controls and upgrades. See tests/release_gate.py.
          release-gate =
            pkgs.runCommand "personal-omp-plugin-release-gate"
              {
                nativeBuildInputs = [
                  omp
                  pkgs.bun
                  pkgs.git
                  pkgs.python3
                ];
                release = nixpkgs.lib.fileset.toSource {
                  root = ./.;
                  fileset = nixpkgs.lib.fileset.unions [
                    ./.omp-plugin
                    ./plugin
                    ./tests
                    ./bunfig.toml
                  ];
                };
              }
              ''
                export HOME="$TMPDIR/home"
                mkdir -p "$HOME"
                export OMP_BIN=${nixpkgs.lib.getExe omp}
                cd "$release"
                python3 tests/release_gate.py
                touch "$out"
              '';

          bun-runtime =
            pkgs.runCommand "personal-omp-plugin-bun-runtime"
              {
                nativeBuildInputs = [ pkgs.bun ];
              }
              ''
                test "$(bun --version)" = "${pkgs.bun.version}"
                touch "$out"
              '';

          openspec-version =
            pkgs.runCommand "personal-omp-plugin-openspec-version"
              {
                nativeBuildInputs = [ openspec ];
              }
              ''
                export HOME="$TMPDIR/home"
                export OPENSPEC_TELEMETRY=0
                mkdir -p "$HOME"
                test "$(openspec --version)" = "${openspec.version}"
                touch "$out"
              '';

          # This repository defines the check and consumes it like any other,
          # so the definition cannot drift from what the fleet runs.
          openspec-contracts = self.lib.openspecCheck {
            inherit pkgs;
            src = ./.;
            name = "personal-omp-plugin-openspec-contracts";
          };

          openspec-adapters =
            pkgs.runCommand "personal-omp-plugin-openspec-adapters"
              {
                nativeBuildInputs = [ pkgs.bun ];
                source = nixpkgs.lib.fileset.toSource {
                  root = ./.;
                  fileset = nixpkgs.lib.fileset.unions [
                    ./.github/workflows/openspec.yml
                    ./README.md
                    ./package.json
                    ./openspec/config.yaml
                    ./plugin
                    ./scripts/check-toolchain.ts
                    ./scripts/openspec-adapters.ts
                    ./scripts/openspec-skill-policy.ts
                  ];
                };
              }
              ''
                export HOME="$TMPDIR/home"
                mkdir -p "$HOME"

                bun "$source/scripts/openspec-adapters.ts" check ${nixpkgs.lib.getExe openspec}

                touch "$out"
              '';
        }
      );

      devShells = forAllSystems (
        system:
        let
          pkgs = nixpkgs.legacyPackages.${system};
        in
        {
          default = pkgs.mkShellNoCC {
            packages = [
              pkgs.bun
              pkgs.nodejs_24
              pkgs.git
              pkgs.lefthook
              self.packages.${system}.openspec
            ];

            # Installing is idempotent, so it is safe on every entry. The guard
            # keeps it quiet outside a work tree.
            shellHook = ''
              if [ -d .git ]; then
                lefthook install >/dev/null
              fi
            '';
          };
        }
      );

      formatter = forAllSystems (system: nixpkgs.legacyPackages.${system}.nixfmt-tree);
    };
}
