use axum::{
    body::Body,
    http::{Request, StatusCode},
};
use http_body_util::BodyExt;
use serde_json::{json, Value};
use tower::ServiceExt;

async fn pattern(body: Value) -> (StatusCode, Value) {
    let response = skating_planning_service::app()
        .oneshot(
            Request::post("/api/v1/step-patterns")
                .header("content-type", "application/json")
                .body(Body::from(body.to_string()))
                .unwrap(),
        )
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
    let (status, result) = pattern(request).await;
    assert_eq!(status, StatusCode::OK);
    assert!(
        result["steps"] == json!(["Mohawk", "Rocker", "Rocker"])
            || result["steps"] == json!(["Rocker", "Mohawk", "Rocker"])
    );
    assert_eq!(result["states"][3], "RBO");
    assert_eq!(result["repeat"][3], "LFO");
}

#[tokio::test]
async fn serpentine_places_each_step_and_closes_both_passes() {
    let mut request = json!({"start":"LFO","length":4,"alternate":true,"serpentine":true,
        "allowed":["ThreeTurn","Rocker","Loop","Choctaw"],"required":["ThreeTurn","Rocker","Loop","Choctaw"]});
    let (status, result) = pattern(request.clone()).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        result["placements"],
        json!(["lobe", "axis", "lobe", "axis"])
    );
    assert_eq!(result["states"][4], "RBO");
    assert_eq!(result["repeat"][4], "LFO");
    request["required"] = json!([]);
    request["allowed"] = json!(["Loop", "Counter"]);
    request["alternate"] = json!(false);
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
async fn mohawk_switches_sides_then_returns_to_start() {
    let request =
        json!({"start":"LFO","length":1,"alternate":true,"allowed":["Mohawk"],"required":[]});
    let (status, result) = pattern(request).await;
    assert_eq!(status, StatusCode::OK);
    assert_eq!(
        result,
        json!({"steps":["Mohawk"],"states":["LFO","RBO"],"repeat":["RBO","LFO"]})
    );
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
