use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use http_body_util::BodyExt;
use serde_json::{json, Value};
use tower::ServiceExt;

async fn pattern(body: Value) -> (StatusCode, Value) {
    post("/api/v1/step-patterns", body).await
}

async fn post(path: &str, body: Value) -> (StatusCode, Value) {
    send(
        Request::post(path)
            .header("content-type", "application/json")
            .body(Body::from(body.to_string()))
            .unwrap(),
    )
    .await
}

async fn open(code: &str) -> (StatusCode, Value) {
    let path = format!("/api/v1/step-patterns/{code}");
    send(Request::get(path).body(Body::empty()).unwrap()).await
}

async fn send(request: Request<Body>) -> (StatusCode, Value) {
    let response = skating_planning_service::app()
        .oneshot(request)
        .await
        .unwrap();
    let status = response.status();
    let bytes = response.into_body().collect().await.unwrap().to_bytes();
    (status, serde_json::from_slice(&bytes).unwrap_or_default())
}

#[tokio::test]
async fn empty_lobes_keep_the_edge_and_do_not_count_as_steps() {
    let mut request = json!({"start":"LFO","length":2,"alternate":false,"serpentine":true,
        "allowed":["Rocker"],"required":["Rocker"]});
    let (status, result) = pattern(request.clone()).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(result["steps"], json!(["Rocker", "Rocker"]));
    assert_eq!(result["placements"], json!(["axis", "axis"]));
    assert_eq!(result["states"], json!(["LFO", "LBO", "LFO"]));

    request["alternate"] = json!(true);
    assert_eq!(pattern(request.clone()).await.1["code"], "noPattern");
    request["length"] = json!(3);
    request["allowed"] = json!(["Rocker", "Mohawk"]);
    request["required"] = json!(["Rocker", "Mohawk"]);
    // Two crossings keep the curvature, so the repeat cannot be a mirror image.
    assert_eq!(pattern(request).await.1["code"], "noPattern");
}

#[tokio::test]
async fn alternate_sides_mirrors_the_choctaw_and_three_turn_exercise() {
    let request = json!({"start":"LFO","length":2,"alternate":true,"serpentine":true,
        "allowed":["Choctaw","ThreeTurn"],"required":["Choctaw","ThreeTurn"]});
    let mut glide_first = false;
    let mut turn_first = false;
    for _ in 0..64 {
        let (status, result) = pattern(request.clone()).await;
        assert_eq!(status, StatusCode::OK);
        if result["steps"][0] == "Choctaw" {
            glide_first = true;
            assert_eq!(result["placements"], json!(["axis", "lobe"]));
            assert_eq!(result["states"], json!(["LFO", "RBI", "RFO"]));
            assert_eq!(result["repeat"], json!(["RFO", "LBI", "LFO"]));
        } else {
            turn_first = true;
            assert_eq!(result["placements"], json!(["lobe", "axis"]));
            assert_eq!(result["states"], json!(["LFO", "LBI", "RFO"]));
            assert_eq!(result["repeat"], json!(["RFO", "RBI", "LFO"]));
        }
    }
    assert!(glide_first && turn_first);
}

#[tokio::test]
async fn mirrored_passes_have_odd_crossings_and_can_share_a_lobe() {
    let all = json!([
        "ThreeTurn",
        "Bracket",
        "Rocker",
        "Counter",
        "Loop",
        "Twizzle",
        "Mohawk",
        "Choctaw"
    ]);
    for start in ["LFO", "LFI", "LBO", "LBI", "RFO", "RFI", "RBO", "RBI"] {
        let other = if start.starts_with('L') { "R" } else { "L" };
        let mirror = format!("{other}{}", &start[1..]);
        for length in 2..=16 {
            let (status, result) = pattern(json!({"start":start,"length":length,
                "alternate":true,"serpentine":true,"allowed":all,"required":[]}))
            .await;
            assert_eq!(status, StatusCode::OK);
            assert_eq!(result["states"][length], json!(mirror));
            assert_eq!(result["repeat"][0], json!(mirror));
            assert_eq!(result["repeat"][length], start);
            let places = result["placements"].as_array().unwrap();
            assert_eq!(places.len(), length);
            assert_eq!(places.iter().filter(|p| *p == "axis").count() % 2, 1);
            // The rule applies in a pass. The repeat can add a second step to the last lobe.
            assert!(!places.windows(2).any(|p| p[0] == "lobe" && p[1] == "lobe"));
            if length == 3 {
                assert_eq!(result["placements"], json!(["lobe", "axis", "lobe"]));
            }
        }
    }
}

#[tokio::test]
async fn serpentine_places_each_step_and_closes_both_passes() {
    let mut request = json!({"start":"LFO","length":4,"alternate":false,"serpentine":true,
        "allowed":["ThreeTurn","Rocker","Bracket"],"required":["ThreeTurn","Rocker","Bracket"]});
    let (status, result) = pattern(request.clone()).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        result["placements"],
        json!(["lobe", "axis", "lobe", "axis"])
    );
    assert_eq!(result["states"][4], "LFO");
    assert_eq!(result["repeat"][4], "LFO");
    request["required"] = json!([]);
    request["allowed"] = json!(["Loop", "Counter"]);
    for length in 1..=16 {
        request["length"] = json!(length);
        let (status, result) = pattern(request.clone()).await;
        if length >= 2 {
            assert_eq!(status, StatusCode::OK);
            assert_eq!(result["states"][length], "LFO");
            let steps = result["steps"].as_array().unwrap();
            assert_eq!(steps.len(), length);
            assert_eq!(steps[length - 1], "Counter");
            assert!(!steps.windows(2).any(|p| p[0] == "Loop" && p[1] == "Loop"));
        } else {
            assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY);
            assert_eq!(result["code"], "noPattern");
        }
    }
    request["allowed"] = json!(["Loop"]);
    assert_eq!(pattern(request).await.1["code"], "noPattern");
}

#[tokio::test]
async fn free_mohawk_and_rocker_mirror_then_return_to_start() {
    let request = json!({"start":"LFO","length":2,"alternate":true,"allowed":["Mohawk","Rocker"],"required":["Mohawk","Rocker"]});
    let (status, result) = pattern(request).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(result["states"][2], "RFO");
    assert_eq!(result["repeat"][0], "RFO");
    assert_eq!(result["repeat"][2], "LFO");
    assert_eq!(result.get("placements"), None);
}

#[tokio::test]
async fn required_steps_fit_exact_length_or_report_no_pattern() {
    let mut request = json!({"start":"RBI","length":4,"alternate":false,"allowed":["Rocker","Loop"],"required":["Rocker","Loop"]});
    let (status, result) = pattern(request.clone()).await;
    assert_eq!(status, StatusCode::OK);
    let steps = result["steps"].as_array().unwrap();
    assert_eq!(steps.len(), 4);
    assert_eq!(steps.iter().filter(|s| *s == "Rocker").count(), 2);
    assert_eq!(steps.iter().filter(|s| *s == "Loop").count(), 2);
    assert_eq!(result["states"][4], "RBI");
    request["alternate"] = json!(true);
    assert_eq!(pattern(request.clone()).await.1["code"], "noPattern");
    for value in [
        json!([]),
        json!(["CrossRoll"]),
        json!(["Rocker"]),
        json!(["Loop", "Loop"]),
    ] {
        request["allowed"] = value;
        assert_eq!(pattern(request.clone()).await.1["code"], "invalidPattern");
    }
}

#[tokio::test]
async fn each_pattern_occurs_once_before_one_occurs_again() {
    // On the lobe, only the Mohawk changes the foot and keeps the edge. The Rocker or
    // the Counter restores the direction. Each pair has two orders: four patterns.
    let mut request = json!({"start":"LFO","length":2,"alternate":true,"serpentine":true,
        "allowed":["ThreeTurn","Bracket","Rocker","Counter","Loop","Mohawk"],"required":[]});
    let mut expected = vec![
        json!(["Counter", "Mohawk"]),
        json!(["Mohawk", "Counter"]),
        json!(["Mohawk", "Rocker"]),
        json!(["Rocker", "Mohawk"]),
    ];
    expected.sort_by_key(Value::to_string);
    for _ in 0..8 {
        let mut shown = vec![];
        for _ in 0..4 {
            request["exclude"] = json!(shown);
            let (status, result) = pattern(request.clone()).await;
            assert_eq!(status, StatusCode::OK);
            assert_eq!(result["count"], 4);
            shown.push(result["steps"].clone());
        }
        // All four are excluded. A new round starts with a different pattern.
        request["exclude"] = json!(shown);
        assert_ne!(&pattern(request.clone()).await.1["steps"], &shown[3]);
        shown.sort_by_key(Value::to_string);
        assert_eq!(shown, expected);
    }
}

#[tokio::test]
async fn the_only_pattern_stays_available_and_other_exclusions_have_no_effect() {
    let request = json!({"start":"LFO","length":2,"alternate":false,"serpentine":true,
        "allowed":["Rocker"],"required":[],
        "exclude":[["Loop"],[],["Rocker","Rocker","Rocker"],["Rocker","Rocker"]]});
    let (status, result) = pattern(request).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(result["steps"], json!(["Rocker", "Rocker"]));
    assert_eq!(result["count"], 1);
}

#[tokio::test]
async fn the_count_includes_each_permitted_order() {
    let all = json!([
        "ThreeTurn",
        "Bracket",
        "Rocker",
        "Counter",
        "Loop",
        "Twizzle",
        "Mohawk",
        "Choctaw"
    ]);
    // Counted independently by enumeration of all step orders.
    for (length, alternate, serpentine, count) in [
        (2, true, true, 8),
        (3, true, true, 16),
        (4, true, true, 160),
        (5, true, true, 960),
        (3, false, true, 20),
        (2, false, true, 5),
        (4, false, true, 102),
        // Pairs of steps with the same changes give 8^16 / 8 free patterns.
        (16, true, false, 35_184_372_088_832_u64),
    ] {
        let request = json!({"start":"LFO","length":length,"alternate":alternate,
            "serpentine":serpentine,"allowed":all,"required":[]});
        let (_, result) = pattern(request.clone()).await;
        assert_eq!(result["count"], count, "{length} {alternate} {serpentine}");
        let counted = post("/api/v1/step-patterns/count", request).await;
        assert_eq!(counted, (StatusCode::OK, json!({"count":count})));
    }
    // Counted by enumeration for: off, allowed, required.
    for (length, serpentine, counts) in [
        (2, true, [8, 23, 15]),
        (3, true, [16, 66, 50]),
        (4, true, [160, 548, 388]),
        (3, false, [48, 176, 128]),
    ] {
        for (change, count) in ["off", "allowed", "required"].into_iter().zip(counts) {
            let (_, result) = pattern(json!({"start":"RBI","length":length,"alternate":true,
                "serpentine":serpentine,"changeFoot":change,"allowed":all,"required":[]}))
            .await;
            assert_eq!(result["count"], count, "{length} {serpentine} {change}");
        }
    }
    // Rockers restore the direction only in pairs, but alternate sides needs an odd number.
    let mut request = json!({"start":"LFO","length":3,"alternate":true,"serpentine":true,
        "allowed":["Rocker"],"required":[]});
    let counted = post("/api/v1/step-patterns/count", request.clone()).await;
    assert_eq!(counted, (StatusCode::OK, json!({"count":0})));
    request["length"] = json!(17);
    let (status, result) = post("/api/v1/step-patterns/count", request).await;
    assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(result["code"], "invalidPattern");
}

#[tokio::test]
async fn a_code_opens_the_same_pattern() {
    // S pattern, alternate sides, LFO, Counter (4) and Choctaw (8) do not return to the edge.
    // Choctaw (8) and Three Turn (1) do.
    let (status, result) = open("SA-LFO-81").await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(result["steps"], json!(["Choctaw", "ThreeTurn"]));
    assert_eq!(result["placements"], json!(["axis", "lobe"]));
    assert_eq!(result["states"], json!(["LFO", "RBI", "RFO"]));
    assert_eq!(result["repeat"], json!(["RFO", "LBI", "LFO"]));
    assert_eq!(open("%20sa-lfo-81%20").await.1, result);

    // The Loop (5) and the Three Turn (1) of the repeat are on the same lobe.
    let (_, result) = open("SA-LFO-185").await;
    assert_eq!(result["placements"], json!(["lobe", "axis", "lobe"]));
    assert_eq!(result["states"], json!(["LFO", "LBI", "RFO", "RFO"]));
    assert_eq!(result["repeat"], json!(["RFO", "RBI", "LFO", "LFO"]));

    let all = json!([
        "ThreeTurn",
        "Bracket",
        "Rocker",
        "Counter",
        "Loop",
        "Twizzle",
        "Mohawk",
        "Choctaw"
    ]);
    for start in ["LFO", "LFI", "LBO", "LBI", "RFO", "RFI", "RBO", "RBI"] {
        for (alternate, serpentine) in [(true, true), (false, true), (true, false), (false, false)]
        {
            for length in [2, 5, 16] {
                let (_, mut generated) = pattern(json!({"start":start,"length":length,
                    "alternate":alternate,"serpentine":serpentine,"allowed":all,"required":[]}))
                .await;
                generated.as_object_mut().unwrap().remove("count");
                let code = generated["code"].as_str().unwrap();
                assert_eq!(open(code).await, (StatusCode::OK, generated.clone()));
            }
        }
    }
}

#[tokio::test]
async fn codes_that_the_generator_cannot_give_are_invalid() {
    for code in [
        "SA-LFO-48", // The edge changes.
        "SA-LFO-55", // Two steps on one lobe.
        "SS-LFO-35", // On the same side, the pass ends on a lobe.
        "SA-LFO-",
        "SA-LFO-09",
        "FS-LFO-55555555555555555", // 17 steps
        "XA-LFO-81",
        "SA-LXO-81",
        "SA-LFO-81-1",
        "SA",
        "%C3%A4",
    ] {
        let (status, result) = open(code).await;
        assert_eq!(status, StatusCode::UNPROCESSABLE_ENTITY, "{code}");
        assert_eq!(result["code"], "invalidCode", "{code}");
    }
}

#[tokio::test]
async fn a_change_of_foot_joins_one_foot_turns_to_the_mirrored_repeat() {
    // The four turns stay on one foot. Without a change of foot, no length can mirror the pass.
    let mut request = json!({"start":"LFO","length":2,"alternate":true,"serpentine":true,
        "allowed":["ThreeTurn","Bracket","Rocker","Counter"],"required":[]});
    assert_eq!(pattern(request.clone()).await.1["code"], "noPattern");
    request["changeFoot"] = json!("allowed");
    // Lobe and axis: 2 x 2 turns in both orders. Axis and axis: 2 x 2 turns.
    assert_eq!(pattern(request.clone()).await.1["count"], 12);

    request["allowed"] = json!(["ThreeTurn", "Rocker"]);
    request["required"] = json!(["ThreeTurn", "Rocker"]);
    let (status, result) = pattern(request.clone()).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(result["count"], 2);
    // Step from LFI to RFO, and at the end of the repeat from RFI to LFO.
    assert_eq!(result["states"][2], "LFI");
    assert_eq!(result["repeat"][0], "RFO");
    assert_eq!(result["repeat"][2], "RFI");

    // On the same side, the change of foot has no effect.
    request["alternate"] = json!(false);
    assert_eq!(pattern(request.clone()).await.1["code"], "noPattern");
    request["changeFoot"] = json!("sometimes");
    assert_eq!(pattern(request).await.1["code"], "invalidPattern");
}

#[tokio::test]
async fn a_required_change_of_foot_excludes_passes_that_already_end_on_the_other_foot() {
    let mut request = json!({"start":"LFO","length":2,"alternate":true,"serpentine":true,
        "allowed":["Rocker","Mohawk"],"required":[]});
    for (change, count) in [("off", 2), ("allowed", 3), ("required", 1)] {
        request["changeFoot"] = json!(change);
        assert_eq!(pattern(request.clone()).await.1["count"], count, "{change}");
    }
    assert_eq!(
        pattern(request).await.1["steps"],
        json!(["Rocker", "Rocker"])
    );
}

#[tokio::test]
async fn a_code_opens_a_pattern_with_a_change_of_foot() {
    let (status, result) = open("SA-LFO-13").await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(result["states"], json!(["LFO", "LBI", "LFI"]));
    assert_eq!(result["repeat"], json!(["RFO", "RBI", "RFI"]));
    // A change of foot cannot change the direction.
    assert_eq!(open("SA-LFO-35").await.1["code"], "invalidCode");
}
