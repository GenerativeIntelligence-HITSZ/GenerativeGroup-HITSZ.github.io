window.GRIPWORLD_MEDIA = {
  "real": {
    "views": {
      "head": "Head camera",
      "left": "Left wrist",
      "right": "Right wrist"
    },
    "multiview": true,
    "cases": [
      {
        "title": "Red block pickup",
        "frames": 171,
        "description": "Pick up the red block.",
        "start": 0,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "real_robot/reference/red_block_pickup.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "real_robot/gripworld/red_block_pickup.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "real_robot/bwm/red_block_pickup.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "real_robot/cosmos_predict2_5/red_block_pickup.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "real_robot/ctrlworld/red_block_pickup.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "real_robot/irasim/red_block_pickup.mp4"
            },
            "fps": {
              "head": 20
            }
          }
        ]
      },
      {
        "title": "Drawer opening",
        "frames": 280,
        "description": "Pull open the drawer.",
        "start": 0,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "real_robot/reference/drawer_opening.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "real_robot/gripworld/drawer_opening.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "real_robot/bwm/drawer_opening.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "real_robot/cosmos_predict2_5/drawer_opening.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "real_robot/ctrlworld/drawer_opening.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "real_robot/irasim/drawer_opening.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          }
        ]
      },
      {
        "title": "Table wiping",
        "frames": 87,
        "description": "Clean the tabletop with the cloth.",
        "start": 0,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "real_robot/reference/table_wiping.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "real_robot/gripworld/table_wiping.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "real_robot/bwm/table_wiping.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "real_robot/cosmos_predict2_5/table_wiping.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "real_robot/ctrlworld/table_wiping.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "real_robot/irasim/table_wiping.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          }
        ]
      },
      {
        "title": "Switch pressing",
        "frames": 100,
        "description": "Turn on the switch.",
        "start": 0,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "real_robot/reference/switch_pressing.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "real_robot/gripworld/switch_pressing.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "real_robot/bwm/switch_pressing.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "real_robot/cosmos_predict2_5/switch_pressing.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "real_robot/ctrlworld/switch_pressing.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "real_robot/irasim/switch_pressing.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          }
        ]
      },
      {
        "title": "Bottle manipulation",
        "frames": 366,
        "description": "Put the green bottle into the box on the left.",
        "start": 0,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "real_robot/reference/bottle_manipulation.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "real_robot/gripworld/bottle_manipulation.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "real_robot/bwm/bottle_manipulation.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "real_robot/cosmos_predict2_5/bottle_manipulation.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "real_robot/ctrlworld/bottle_manipulation.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "real_robot/irasim/bottle_manipulation.mp4"
            },
            "fps": {
              "head": 20,
              "left": 20,
              "right": 20
            }
          }
        ]
      }
    ]
  },
  "robotwin": {
    "views": {
      "head": "Head camera",
      "left": "Left wrist",
      "right": "Right wrist"
    },
    "multiview": true,
    "cases": [
      {
        "title": "Bell pressing",
        "frames": 39,
        "start": 41,
        "fps": 16.666666666666668,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/reference/bell_pressing.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "robotwin_comparison/gripworld/bell_pressing.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/bwm/bell_pressing.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/cosmos_predict2_5/bell_pressing.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/ctrlworld/bell_pressing.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/irasim/bell_pressing.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          }
        ]
      },
      {
        "title": "Block stacking",
        "frames": 281,
        "start": 41,
        "fps": 16.666666666666668,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/reference/block_stacking.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "robotwin_comparison/gripworld/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/bwm/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/cosmos_predict2_5/block_stacking.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/ctrlworld/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/irasim/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          }
        ]
      },
      {
        "title": "Bowl stacking",
        "frames": 281,
        "start": 41,
        "fps": 16.666666666666668,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/reference/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "robotwin_comparison/gripworld/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "BWM",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/bwm/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "Cosmos-Predict2.5",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/cosmos_predict2_5/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "Ctrl-World",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/ctrlworld/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "IRASim",
            "ours": false,
            "videos": {
              "head": "robotwin_comparison/irasim/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          }
        ]
      }
    ]
  },
  "ablation": {
    "views": {
      "head": "Head camera",
      "left": "Left wrist",
      "right": "Right wrist"
    },
    "multiview": true,
    "cases": [
      {
        "title": "Block stacking",
        "frames": 266,
        "start": 41,
        "fps": 16.666666666666668,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/reference/block_stacking.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "robotwin_ablation/gripworld/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "RGB-only",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/rgb_only/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "RGB + Depth",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/rgb_depth/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "w/o ROI loss",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/without_roi_loss/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "w/o DPT loss",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/without_dpt_loss/block_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          }
        ]
      },
      {
        "title": "Bowl stacking",
        "frames": 265,
        "start": 41,
        "fps": 16.666666666666668,
        "tracks": [
          {
            "label": "Reference",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/reference/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.666666666666668,
              "left": 16.666666666666668,
              "right": 16.666666666666668
            }
          },
          {
            "label": "GRIPWorld",
            "ours": true,
            "videos": {
              "head": "robotwin_ablation/gripworld/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "RGB-only",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/rgb_only/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "RGB + Depth",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/rgb_depth/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "w/o ROI loss",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/without_roi_loss/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          },
          {
            "label": "w/o DPT loss",
            "ours": false,
            "videos": {
              "head": "robotwin_ablation/without_dpt_loss/bowl_stacking.mp4"
            },
            "fps": {
              "head": 16.67,
              "left": 16.67,
              "right": 16.67
            }
          }
        ]
      }
    ]
  },
  "diagnostics": {
    "views": {
      "head": "Head camera"
    },
    "cases": [
      {
        "title": "Drawer opening",
        "frames": 48,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference RGB",
            "videos": {
              "head": "video_diagnostics/drawer_opening/reference_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Reference inverse depth",
            "videos": {
              "head": "video_diagnostics/drawer_opening/reference_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "ROI soft target",
            "videos": {
              "head": "video_diagnostics/drawer_opening/reference_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted RGB",
            "videos": {
              "head": "video_diagnostics/drawer_opening/predicted_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted inverse depth",
            "videos": {
              "head": "video_diagnostics/drawer_opening/predicted_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted ROI",
            "videos": {
              "head": "video_diagnostics/drawer_opening/predicted_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          }
        ],
        "start": 169
      },
      {
        "title": "Switch pressing",
        "frames": 48,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference RGB",
            "videos": {
              "head": "video_diagnostics/switch_pressing/reference_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Reference inverse depth",
            "videos": {
              "head": "video_diagnostics/switch_pressing/reference_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "ROI soft target",
            "videos": {
              "head": "video_diagnostics/switch_pressing/reference_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted RGB",
            "videos": {
              "head": "video_diagnostics/switch_pressing/predicted_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted inverse depth",
            "videos": {
              "head": "video_diagnostics/switch_pressing/predicted_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted ROI",
            "videos": {
              "head": "video_diagnostics/switch_pressing/predicted_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          }
        ],
        "start": 41
      },
      {
        "title": "Table wiping",
        "frames": 48,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference RGB",
            "videos": {
              "head": "video_diagnostics/table_wiping/reference_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Reference inverse depth",
            "videos": {
              "head": "video_diagnostics/table_wiping/reference_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "ROI soft target",
            "videos": {
              "head": "video_diagnostics/table_wiping/reference_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted RGB",
            "videos": {
              "head": "video_diagnostics/table_wiping/predicted_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted inverse depth",
            "videos": {
              "head": "video_diagnostics/table_wiping/predicted_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted ROI",
            "videos": {
              "head": "video_diagnostics/table_wiping/predicted_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          }
        ],
        "start": 57
      },
      {
        "title": "Red block pickup",
        "frames": 48,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference RGB",
            "videos": {
              "head": "video_diagnostics/red_block_pickup/reference_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Reference inverse depth",
            "videos": {
              "head": "video_diagnostics/red_block_pickup/reference_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "ROI soft target",
            "videos": {
              "head": "video_diagnostics/red_block_pickup/reference_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted RGB",
            "videos": {
              "head": "video_diagnostics/red_block_pickup/predicted_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted inverse depth",
            "videos": {
              "head": "video_diagnostics/red_block_pickup/predicted_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted ROI",
            "videos": {
              "head": "video_diagnostics/red_block_pickup/predicted_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          }
        ],
        "start": 65
      },
      {
        "title": "Bottle manipulation",
        "frames": 48,
        "fps": 20,
        "tracks": [
          {
            "label": "Reference RGB",
            "videos": {
              "head": "video_diagnostics/bottle_manipulation/reference_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Reference inverse depth",
            "videos": {
              "head": "video_diagnostics/bottle_manipulation/reference_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "ROI soft target",
            "videos": {
              "head": "video_diagnostics/bottle_manipulation/reference_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted RGB",
            "videos": {
              "head": "video_diagnostics/bottle_manipulation/predicted_rgb.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted inverse depth",
            "videos": {
              "head": "video_diagnostics/bottle_manipulation/predicted_depth.mp4"
            },
            "fps": {
              "head": 20
            }
          },
          {
            "label": "Predicted ROI",
            "videos": {
              "head": "video_diagnostics/bottle_manipulation/predicted_roi.mp4"
            },
            "fps": {
              "head": 20
            }
          }
        ],
        "start": 265
      }
    ],
    "depthResampled": true
  }
};
