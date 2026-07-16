import { Circuit } from "@tscircuit/core"
import { test, expect } from "bun:test"
import { getSimpleRouteJson } from "solver-utils"
import { getDebugSvg } from "../../../infinite-grid-ijump-astar/tests/fixtures/get-debug-svg"
import { MultilayerIjump } from "../../MultilayerIjump"

const Pad = (props: { name: string; pcbX?: number; pcbY?: number }) => (
  <chip name={props.name} pcbX={props.pcbX} pcbY={props.pcbY}>
    <footprint>
      <smtpad
        pcbX={0}
        pcbY={0}
        shape="rect"
        width="0.8mm"
        height="0.8mm"
        layer="top"
        portHints={["pin1"]}
      />
    </footprint>
  </chip>
)

test("repro3 wild trace jump around dense pad row", () => {
  const circuit = new Circuit()

  circuit.add(
    <board width="12mm" height="14mm" routingDisabled>
      {Array.from({ length: 9 }, (_, idx) => (
        <Pad key={idx} name={`O${idx}`} pcbX={(idx - 4) * 1.05} pcbY={0} />
      ))}
      <Pad name="A" pcbX={0} pcbY={-10} />
      <Pad name="B" pcbX={0} pcbY={1.2} />
      <trace from=".A > .pin1" to=".B > .pin1" />
    </board>,
  )

  const inputCircuitJson = circuit.getCircuitJson()
  const input = getSimpleRouteJson(inputCircuitJson, { layerCount: 2 })

  const autorouter = new MultilayerIjump({
    input,
    debug: true,
  })

  const solution = autorouter.solveAndMapToTraces()

  expect(
    getDebugSvg({
      inputCircuitJson,
      autorouter,
      solution,
      rowHeight: 14,
      colWidth: 16,
      colCount: 5,
    }),
  ).toMatchSvgSnapshot(import.meta.path)

  expect(solution).toHaveLength(1)
})
