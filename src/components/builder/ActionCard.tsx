import { needsLocation } from "@/utils/needsLocation";
import { objects } from "@/data/objects";
import { verbs } from "@/data/verbs";

interface ActionCardProps {
  number: number;
  verb: string;
  object: string;
  hand: string;
  reference: string;
  location: string;

  onChange: (
    field:
      | "verb"
      | "object"
      | "hand"
      | "reference"
      | "location",
    value: string
  ) => void;
}

export default function ActionCard({
  number,
  verb,
  object,
  hand,
  reference,
  location,
  onChange,
}: ActionCardProps) {

  const filteredObjects = objects
    .filter((item) =>
      item.includes(object.toLowerCase())
    )
    .slice(0, 5);


  return (
    <div className="rounded-2xl border border-zinc-700 bg-zinc-950 p-5">

      <h3 className="font-semibold text-white">
        Action {number}
      </h3>


      <div className="mt-4 space-y-4">


        {/* Verb */}
        <div>
          <label className="text-sm text-zinc-400">
            Verb
          </label>

          <select
            value={verb}
            onChange={(e) =>
              onChange(
                "verb",
                e.target.value
              )
            }
            className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white"
          >

            {verbs.map((item) => (
              <option
                key={item.name}
                value={item.name}
              >
                {item.name}
              </option>
            ))}

          </select>

        </div>



        {/* Object */}
        <div className="relative">

          <label className="text-sm text-zinc-400">
            Object
          </label>


          <input
            value={object}
            onChange={(e) =>
              onChange(
                "object",
                e.target.value
              )
            }
            placeholder="Search object..."
            className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white"
          />


          {object && filteredObjects.length > 0 && (
            <div className="absolute z-20 mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900">

              {filteredObjects.map((item) => (

                <button
                  key={item}
                  onClick={() =>
                    onChange(
                      "object",
                      item
                    )
                  }
                  className="block w-full px-4 py-2 text-left text-white hover:bg-zinc-800"
                >
                  {item}
                </button>

              ))}

            </div>
          )}

        </div>




        {/* Reference */}
        {number > 1 && (

          <div>

            <label className="text-sm text-zinc-400">
              Reference
            </label>


            <select
              value={reference}
              onChange={(e) =>
                onChange(
                  "reference",
                  e.target.value
                )
              }
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white"
            >

              <option value="object">
                Object Name
              </option>

              <option value="it">
                it
              </option>

              <option value="them">
                them
              </option>

            </select>

          </div>

        )}





        {/* Location */}
        {needsLocation(verb) && (

          <div>

            <label className="text-sm text-zinc-400">
              Location
            </label>


            <input
              value={location}
              onChange={(e) =>
                onChange(
                  "location",
                  e.target.value
                )
              }
              placeholder="Enter destination..."
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-900 p-3 text-white"
            />

          </div>

        )}





        {/* Hand */}
        <div>

          <label className="text-sm text-zinc-400">
            Hand
          </label>


          <div className="mt-2 flex gap-2">

            {["Left", "Right", "Both"].map((item) => (

              <button
                key={item}
                onClick={() =>
                  onChange(
                    "hand",
                    item
                  )
                }
                className={`rounded-xl px-4 py-2 text-white ${
                  hand === item
                    ? "bg-emerald-600"
                    : "bg-zinc-800"
                }`}
              >
                {item}
              </button>

            ))}

          </div>

        </div>


      </div>

    </div>
  );
}