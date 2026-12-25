using UnityEngine;

// Build step 11: a platform the player can jump up through and then stand on.
// Attach this script to the platform's trigger object (a child of the platform).
// The file must be called CollisionTrigger.cs.
public class CollisionTrigger : MonoBehaviour
{
    public BoxCollider2D platformCollider;   // the solid collider the player stands on
    public BoxCollider2D platformTrigger;    // the trigger area under the platform

    private BoxCollider2D playerCollider;    // the player's collider

    // Start runs once: find the player's collider.
    void Start()
    {
        playerCollider = GameObject.Find("Player").GetComponent<BoxCollider2D>();

        // The platform's two colliders should never affect each other.
        Physics2D.IgnoreCollision(platformCollider, platformTrigger, true);
    }

    // The player has entered the area under the platform: let them pass through it.
    void OnTriggerEnter2D(Collider2D other)
    {
        if (other.gameObject.name == "Player")
        {
            Physics2D.IgnoreCollision(platformCollider, playerCollider, true);
        }
    }

    // The player has left the area: the platform is solid again, so they can land on it.
    void OnTriggerExit2D(Collider2D other)
    {
        if (other.gameObject.name == "Player")
        {
            Physics2D.IgnoreCollision(platformCollider, playerCollider, false);
        }
    }
}
