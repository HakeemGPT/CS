using UnityEngine;

// Build step 10: the camera follows the player, but never shows beyond the edges of the level.
// Attach this script to the Main Camera. The file must be called CameraFollow.cs.
// (The original course file was called CamaeraFollow.cs; this version fixes the spelling
// and moves the code to LateUpdate.)
public class CameraFollow : MonoBehaviour
{
    [SerializeField]
    private float xMin;       // the furthest left the camera may go

    [SerializeField]
    private float xMax;       // the furthest right the camera may go

    [SerializeField]
    private float yMin;       // the lowest the camera may go

    [SerializeField]
    private float yMax;       // the highest the camera may go

    private Transform target; // the player's position

    // Start runs once: find the object named Player.
    void Start()
    {
        target = GameObject.Find("Player").transform;
    }

    // LateUpdate runs after every Update, so the player has already moved this frame.
    void LateUpdate()
    {
        float x = Mathf.Clamp(target.position.x, xMin, xMax);   // keep x between xMin and xMax
        float y = Mathf.Clamp(target.position.y, yMin, yMax);   // keep y between yMin and yMax
        transform.position = new Vector3(x, y, -10);            // a 2D camera stays at z = -10
    }
}
