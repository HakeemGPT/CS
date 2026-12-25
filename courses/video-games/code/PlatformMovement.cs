using UnityEngine;

// Build step 12: a platform that travels back and forth between two points and carries the player.
// Attach this script to the platform object that has the Box Collider 2D.
// The file must be called PlatformMovement.cs.
public class PlatformMovement : MonoBehaviour
{
    [SerializeField]
    private Transform platformTransform;   // the platform that moves (leave empty to move this object)

    [SerializeField]
    private Transform transformB;          // an empty object marking the second end point

    [SerializeField]
    private float movementSpeed;           // units per second, for example 2

    private Vector3 posA;                  // the first end point: where the platform starts
    private Vector3 posB;                  // the second end point
    private Vector3 nextPos;               // where the platform is heading now

    void Start()
    {
        if (platformTransform == null)
        {
            platformTransform = transform;
        }
        posA = platformTransform.position;
        posB = transformB.position;        // read once, so the marker may be anywhere
        nextPos = posB;
    }

    // FixedUpdate keeps the platform in step with the physics that moves the player.
    void FixedUpdate()
    {
        platformTransform.position = Vector3.MoveTowards(platformTransform.position, nextPos, movementSpeed * Time.fixedDeltaTime);

        if (Vector3.Distance(platformTransform.position, nextPos) <= 0.01f)
        {
            ChangeDestination();
        }
    }

    // Swap the destination: A becomes B, B becomes A.
    private void ChangeDestination()
    {
        nextPos = nextPos != posA ? posA : posB;
    }

    // The player lands on the platform: make it a child, so it rides along.
    void OnCollisionEnter2D(Collision2D other)
    {
        if (other.gameObject.CompareTag("Player") && other.transform.position.y > platformTransform.position.y)
        {
            other.transform.SetParent(platformTransform);
        }
    }

    // The player leaves the platform: it is no longer a child.
    void OnCollisionExit2D(Collision2D other)
    {
        if (other.gameObject.CompareTag("Player") && other.transform.parent == platformTransform)
        {
            other.transform.SetParent(null);
        }
    }
}
