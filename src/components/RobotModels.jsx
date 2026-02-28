import { useMemo, useState } from "react";
import burgerImage from "../assets/tb3-burger.png";
import waffleImage from "../assets/tb3-waffle.png";
import wafflePiImage from "../assets/tb3-waffle-pi.png";

const robotModels = [
    {
        id: "burger",
        name: "TurtleBot3 Burger",
        tagline: "Compact and agile for indoor navigation",
        image: burgerImage,
        description:
            "TurtleBot3 Burger is a compact mobile base designed for education and research. It offers reliable mapping, navigation, and teleoperation in tight indoor spaces.",
        highlights: ["Lightweight", "Easy to deploy", "Budget-friendly"],
    },
    {
        id: "waffle",
        name: "TurtleBot3 Waffle",
        tagline: "Balanced performance for labs and classrooms",
        image: waffleImage,
        description:
            "TurtleBot3 Waffle adds a stronger compute platform and more payload flexibility. It is ideal for multi-sensor setups and extended autonomy demos.",
        highlights: ["Stable platform", "Higher payload", "Sensor-ready"],
    },
    {
        id: "waffle-pi",
        name: "TurtleBot3 Waffle Pi",
        tagline: "Cost-optimized power with Raspberry Pi",
        image: wafflePiImage,
        description:
            "TurtleBot3 Waffle Pi combines Waffle's mechanical platform with Raspberry Pi compute. It delivers a strong value-to-performance ratio for mobile robotics learning.",
        highlights: ["Raspberry Pi", "Efficient compute", "Great value"],
    },
];

export default function RobotModels() {
    const [selectedId, setSelectedId] = useState(robotModels[0]?.id);

    const selectedRobot = useMemo(
        () => robotModels.find((robot) => robot.id === selectedId) || robotModels[0],
        [selectedId]
    );

    return (
        <div className="panel robot-gallery">
            <div className="robot-gallery-header">
                <div>
                    <h3>TurtleBot3 Models</h3>
                    <p>Pick a model to view details and key strengths.</p>
                </div>
            </div>

            <div className="robot-grid">
                {robotModels.map((robot) => (
                    <article
                        key={robot.id}
                        className={`robot-card ${selectedId === robot.id ? "is-active" : ""}`}
                    >
                        <div className="robot-image" style={{ backgroundImage: `url(${robot.image})` }} />
                        <div className="robot-meta">
                            <div>
                                <div className="robot-name">{robot.name}</div>
                                <div className="robot-tagline">{robot.tagline}</div>
                            </div>
                            <button
                                className="robot-button"
                                type="button"
                                onClick={() => setSelectedId(robot.id)}
                            >
                                {selectedId === robot.id ? "Viewing" : "View Details"}
                            </button>
                        </div>
                    </article>
                ))}
            </div>

            {selectedRobot && (
                <div className="robot-details">
                    <div className="robot-details-header">
                        <div>
                            <h4>{selectedRobot.name}</h4>
                            <span className="robot-tagline">{selectedRobot.tagline}</span>
                        </div>
                        <div className="robot-badges">
                            {selectedRobot.highlights.map((highlight) => (
                                <span key={highlight} className="robot-badge">
                                    {highlight}
                                </span>
                            ))}
                        </div>
                    </div>
                    <p className="robot-description">{selectedRobot.description}</p>
                </div>
            )}
        </div>
    );
}
